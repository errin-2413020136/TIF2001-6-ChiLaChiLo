jest.mock("../src/config/database", () => ({
  query: jest.fn(),
  connect: jest.fn(),
}));

const pool = require("../src/config/database");
const inventory = require("../src/controllers/inventory.controller");

function response() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

function transactionClient(results) {
  const client = {
    query: jest.fn(),
    release: jest.fn(),
  };
  for (const result of results) {
    client.query.mockResolvedValueOnce(result);
  }
  return client;
}

describe("inventory controller", () => {
  beforeEach(() => jest.clearAllMocks());

  test("listProducts mengembalikan produk untuk cabang default", async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [{ id: 1 }] })
      .mockResolvedValueOnce({ rows: [{ id: 10, name: "Large", price: 20000, stock: 15, unit: "Porsi" }] });
    const res = response();

    await inventory.listProducts({ query: {} }, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json.mock.calls[0][0].items).toHaveLength(1);
  });

  test("adjustStock menolak stok negatif sebelum membuka transaksi", async () => {
    const res = response();

    await inventory.adjustStock({
      params: { id: "1", itemType: "product" },
      body: { stock: -1 },
      auth: { sub: "1" },
    }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(pool.connect).not.toHaveBeenCalled();
  });

  test("adjustStock menyimpan perubahan dan riwayat dalam satu transaksi", async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 1 }] });
    const client = transactionClient([
      {}, { rows: [{ id: 10, stock: 20 }] },
      { rows: [{ id: 10, stock: 20 }] }, {}, {},
    ]);
    pool.connect.mockResolvedValue(client);
    const res = response();

    await inventory.adjustStock({
      params: { id: "10", itemType: "product" },
      body: { stock: 20, note: "Restok mingguan" },
      auth: { sub: "1" },
    }, res);

    expect(client.query).toHaveBeenNthCalledWith(1, "BEGIN");
    expect(client.query).toHaveBeenCalledWith(
      expect.stringContaining("FOR UPDATE"), [10, 1]
    );
    expect(client.query).toHaveBeenCalledWith(
      expect.stringContaining("INSERT INTO stock_movements"),
      [1, "product", 10, 20, 20, "Restok mingguan", "1"]
    );
    expect(client.query).toHaveBeenLastCalledWith("COMMIT");
    expect(client.release).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test("createSale menolak keranjang kosong", async () => {
    const res = response();

    await inventory.createSale({ body: {}, auth: { sub: "1" } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(pool.connect).not.toHaveBeenCalled();
  });

  test("createSale membatalkan transaksi ketika stok tidak cukup", async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 1 }] });
    const client = transactionClient([
      {}, { rows: [{ id: 5 }] },
      { rows: [{ id: 10, name: "Large", price: "20000", stock: 1 }] },
      {},
    ]);
    pool.connect.mockResolvedValue(client);
    const res = response();

    await inventory.createSale({
      body: { items: [{ productId: 10, quantity: 2 }], paymentMethod: "cash" },
      auth: { sub: "1" },
    }, res);

    expect(client.query).toHaveBeenLastCalledWith("ROLLBACK");
    expect(client.release).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(409);
  });

  test("listProducts menolak branchId yang tidak valid", async () => {
    const res = response();

    await inventory.listProducts({ query: { branchId: "abc" } }, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("listIngredients mengembalikan bahan baku untuk cabang yang diminta", async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 2, name: "Tepung tapioka", stock: 25, minimum: 10, unit: "kg", needs_restock: false }],
    });
    const res = response();

    await inventory.listIngredients({ query: { branchId: "1" } }, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json.mock.calls[0][0].items[0].name).toBe("Tepung tapioka");
  });

  test("listSales membatasi limit maksimum menjadi 100", async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 90, order_code: "ORD-90", total: 50000 }] });
    const res = response();

    await inventory.listSales({ query: { branchId: "1", limit: "150" } }, res);

    expect(pool.query).toHaveBeenCalledWith(expect.stringContaining("FROM sales"), [1, 100]);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test("listBranches mengembalikan daftar cabang", async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 1, name: "Cabang Nganjuk", status: "active" }] });
    const res = response();

    await inventory.listBranches({}, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json.mock.calls[0][0].items).toHaveLength(1);
  });

  test("branchSummary menolak ID cabang yang tidak valid", async () => {
    const res = response();

    await inventory.branchSummary({ params: { id: "abc" } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("branchSummary mengembalikan ringkasan cabang yang tersedia", async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 1, name: "Cabang Nganjuk", total_sales: 100000, portions_sold: 8 }],
    });
    const res = response();

    await inventory.branchSummary({ params: { id: "1" } }, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json.mock.calls[0][0].branch.total_sales).toBe(100000);
  });

  test("listShifts mengembalikan daftar shift cabang", async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 4, name: "Shift Pagi", status: "active" }] });
    const res = response();

    await inventory.listShifts({ query: { branchId: "1" } }, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json.mock.calls[0][0].items[0].name).toBe("Shift Pagi");
  });

  test("openShift membuat shift baru ketika belum ada shift aktif", async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ id: 5, name: "Shift Pagi", status: "active" }] });
    const res = response();

    await inventory.openShift({
      body: { branchId: "1", name: "Shift Pagi" },
      auth: { sub: "7" },
    }, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(pool.query).toHaveBeenCalledTimes(2);
  });

  test("openShift menolak shift baru jika masih ada shift aktif", async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 4 }] });
    const res = response();

    await inventory.openShift({
      body: { branchId: "1", name: "Shift Siang" },
      auth: { sub: "7" },
    }, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(pool.query).toHaveBeenCalledTimes(1);
  });

  test("listStockMovements mengembalikan histori pergerakan stok", async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 12, item_type: "product", quantity_before: 5, quantity_after: 3 }],
    });
    const res = response();

    await inventory.listStockMovements({ query: { branchId: "1", limit: "10" } }, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json.mock.calls[0][0].items[0].quantity_after).toBe(3);
  });

  test("closeActiveShift menutup shift yang sedang aktif", async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 4, name: "Shift Pagi", status: "closed" }],
    });
    const res = response();

    await inventory.closeActiveShift({
      body: { branchId: "1" },
      auth: { sub: "7" },
    }, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json.mock.calls[0][0].shift.status).toBe("closed");
  });

  test("closeActiveShift mengembalikan 409 jika tidak ada shift aktif", async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });
    const res = response();

    await inventory.closeActiveShift({
      body: { branchId: "1" },
      auth: { sub: "7" },
    }, res);

    expect(res.status).toHaveBeenCalledWith(409);
  });

  test("adjustStock mendukung perubahan stok bahan baku pecahan", async () => {
    const client = transactionClient([
      {},
      { rows: [{ id: 2, stock: 4.5 }] },
      { rows: [{ id: 2, stock: 5.25 }] },
      {},
      {},
    ]);
    pool.connect.mockResolvedValue(client);
    const res = response();

    await inventory.adjustStock({
      params: { id: "2", itemType: "ingredient" },
      body: { branchId: "1", stock: 5.25, note: "Penyesuaian bahan" },
      auth: { sub: "7" },
    }, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(client.query).toHaveBeenCalledWith(
      expect.stringContaining("ingredient_id"),
      [1, "ingredient", 2, 4.5, 5.25, "Penyesuaian bahan", "7"]
    );
    expect(client.query).toHaveBeenLastCalledWith("COMMIT");
    expect(client.release).toHaveBeenCalled();
  });

  test("adjustStock melakukan rollback dan memberi HTTP 500 ketika query gagal", async () => {
    const errorClient = {
      query: jest.fn()
        .mockResolvedValueOnce({})
        .mockRejectedValueOnce(new Error("database unavailable"))
        .mockResolvedValueOnce({}),
      release: jest.fn(),
    };
    pool.connect.mockResolvedValue(errorClient);
    const res = response();
    const originalError = console.error;
    console.error = jest.fn();

    try {
      await inventory.adjustStock({
        params: { id: "2", itemType: "ingredient" },
        body: { branchId: "1", stock: 5, note: "Test error" },
        auth: { sub: "7" },
      }, res);
    } finally {
      console.error = originalError;
    }

    expect(errorClient.query).toHaveBeenLastCalledWith("ROLLBACK");
    expect(errorClient.release).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test("createSale menolak metode pembayaran yang tidak didukung", async () => {
    const res = response();

    await inventory.createSale({
      body: { items: [{ productId: 10, quantity: 1 }], paymentMethod: "crypto" },
      auth: { sub: "1" },
    }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(pool.connect).not.toHaveBeenCalled();
  });

  test("createSale menolak productId duplikat sebelum transaksi dibuka", async () => {
    const res = response();

    await inventory.createSale({
      body: {
        items: [{ productId: 10, quantity: 1 }, { productId: 10, quantity: 2 }],
        paymentMethod: "cash",
      },
      auth: { sub: "1" },
    }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(pool.connect).not.toHaveBeenCalled();
  });

  test("createSale mengembalikan 409 dan rollback ketika tidak ada shift aktif", async () => {
    const client = transactionClient([{}, { rows: [] }, {}]);
    pool.connect.mockResolvedValue(client);
    const res = response();

    await inventory.createSale({
      body: { branchId: "1", items: [{ productId: 10, quantity: 1 }] },
      auth: { sub: "1" },
    }, res);

    expect(client.query).toHaveBeenLastCalledWith("ROLLBACK");
    expect(res.status).toHaveBeenCalledWith(409);
    expect(client.release).toHaveBeenCalled();
  });

  test("createSale mengembalikan 404 dan rollback ketika produk tidak ditemukan", async () => {
    const client = transactionClient([{}, { rows: [{ id: 5 }] }, { rows: [] }, {}]);
    pool.connect.mockResolvedValue(client);
    const res = response();

    await inventory.createSale({
      body: { branchId: "1", items: [{ productId: 10, quantity: 1 }] },
      auth: { sub: "1" },
    }, res);

    expect(client.query).toHaveBeenLastCalledWith("ROLLBACK");
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test("createSale menyimpan penjualan dan mengurangi stok dalam satu transaksi", async () => {
    const client = transactionClient([
      {},
      { rows: [{ id: 5 }] },
      { rows: [{ id: 10, name: "Large", price: "20000", stock: 10 }] },
      { rows: [{ id: 99, order_code: "ORD-TEST", total: 40000, created_at: "2026-12-22T00:00:00Z" }] },
      {},
      {},
      {},
      {},
    ]);
    pool.connect.mockResolvedValue(client);
    const res = response();

    await inventory.createSale({
      body: { branchId: "1", items: [{ productId: 10, quantity: 2 }], paymentMethod: "cash" },
      auth: { sub: "7" },
    }, res);

    expect(client.query).toHaveBeenLastCalledWith("COMMIT");
    expect(client.query).toHaveBeenCalledWith(
      expect.stringContaining("UPDATE products"),
      [8, 10]
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect(client.release).toHaveBeenCalled();
  });

});
