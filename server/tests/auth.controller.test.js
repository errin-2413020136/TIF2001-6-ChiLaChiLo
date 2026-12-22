jest.mock("../src/config/database", () => ({ query: jest.fn() }));
jest.mock("bcryptjs", () => ({
  hash: jest.fn().mockResolvedValue("hashed-password"),
  compare: jest.fn(),
}));

const pool = require("../src/config/database");
const bcrypt = require("bcryptjs");
const {
  register,
  login,
  authenticateToken,
  requireRole,
  me,
} = require("../src/controllers/auth.controller");
const jwt = require("jsonwebtoken");

function createResponse() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("auth controller", () => {
  const originalSecret = process.env.JWT_SECRET;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = "test-secret-that-is-longer-than-32-characters";
  });

  afterAll(() => {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  });

  test("register menolak input tidak valid tanpa query database", async () => {
    const req = { body: { username: "x", email: "invalid", password: "123" } };
    const res = createResponse();

    await register(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("register menolak secret yang belum dikonfigurasi sebelum menyimpan user", async () => {
    delete process.env.JWT_SECRET;
    const req = { body: { username: "student_01", email: "student@example.com", password: "password-kuat" } };
    const res = createResponse();

    await register(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("register menyimpan hash password dan mengembalikan token", async () => {
    pool.query.mockResolvedValue({
      rows: [{ id: 7, username: "student_01", email: "student@example.com", role: "user" }],
    });
    const req = { body: { username: "student_01", email: "STUDENT@example.com", password: "password-kuat" } };
    const res = createResponse();

    await register(req, res);

    expect(bcrypt.hash).toHaveBeenCalledWith("password-kuat", 12);
    expect(pool.query).toHaveBeenCalledWith(
      expect.stringContaining("INSERT INTO users"),
      ["student_01", "student@example.com", "hashed-password"]
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json.mock.calls[0][0].token).toBeTruthy();
  });

  test("register mengembalikan 409 ketika username atau email sudah digunakan", async () => {
    const duplicateError = new Error("duplicate");
    duplicateError.code = "23505";
    pool.query.mockRejectedValue(duplicateError);
    const req = { body: { username: "student_01", email: "student@example.com", password: "password-kuat" } };
    const res = createResponse();

    await register(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
  });

  test("login menolak kredensial yang salah", async () => {
    pool.query.mockResolvedValue({ rows: [] });
    const req = { body: { identifier: "unknown@example.com", password: "password-kuat" } };
    const res = createResponse();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(bcrypt.compare).not.toHaveBeenCalled();
  });

  test("middleware menolak request tanpa Bearer token", () => {
    const req = { headers: {} };
    const res = createResponse();
    const next = jest.fn();

    authenticateToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("middleware menerima token valid", () => {
    const token = jwt.sign({ sub: "7", role: "user" }, process.env.JWT_SECRET, { issuer: "softdev-api" });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createResponse();
    const next = jest.fn();

    authenticateToken(req, res, next);

    expect(req.auth.sub).toBe("7");
    expect(next).toHaveBeenCalledTimes(1);
  });

  test("middleware menolak JWT yang sudah kedaluwarsa", () => {
    const token = jwt.sign(
      { sub: "7", role: "user" },
      process.env.JWT_SECRET,
      { issuer: "softdev-api", expiresIn: -1 }
    );
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createResponse();
    const next = jest.fn();

    authenticateToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("middleware menolak JWT dengan signature tidak valid", () => {
    const token = jwt.sign(
      { sub: "7", role: "user" },
      "wrong-secret-that-is-long-enough-for-test",
      { issuer: "softdev-api" }
    );
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createResponse();
    const next = jest.fn();

    authenticateToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("requireRole menolak user biasa ketika role admin diwajibkan", () => {
    const middleware = requireRole("admin");
    const req = { auth: { sub: "7", role: "user" } };
    const res = createResponse();
    const next = jest.fn();

    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ message: "Akses ditolak." });
    expect(next).not.toHaveBeenCalled();
  });

  test("requireRole melanjutkan user dengan role yang diizinkan", () => {
    const middleware = requireRole("admin");
    const req = { auth: { sub: "7", role: "admin" } };
    const res = createResponse();
    const next = jest.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  test("login menolak password salah untuk akun yang ditemukan", async () => {
    pool.query.mockResolvedValue({
      rows: [{ id: 7, username: "student_01", email: "student@example.com", password_hash: "stored-hash" }],
    });
    bcrypt.compare.mockResolvedValue(false);
    const res = createResponse();

    await login({ body: { identifier: "student@example.com", password: "wrong-password" } }, res);

    expect(bcrypt.compare).toHaveBeenCalledWith("wrong-password", "stored-hash");
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test("login sukses menerbitkan JWT untuk password yang benar", async () => {
    pool.query.mockResolvedValue({
      rows: [{
        id: 7,
        username: "student_01",
        email: "student@example.com",
        password_hash: "stored-hash",
        role: "user",
      }],
    });
    bcrypt.compare.mockResolvedValue(true);
    const res = createResponse();

    await login({ body: { identifier: "student@example.com", password: "password-kuat" } }, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json.mock.calls[0][0].token).toBeTruthy();
  });

  test("login mengembalikan 500 ketika JWT secret hilang setelah kredensial valid", async () => {
    pool.query.mockResolvedValue({
      rows: [{
        id: 7,
        username: "student_01",
        email: "student@example.com",
        password_hash: "stored-hash",
        role: "user",
      }],
    });
    bcrypt.compare.mockResolvedValue(true);
    delete process.env.JWT_SECRET;
    const res = createResponse();
    const originalError = console.error;
    console.error = jest.fn();

    try {
      await login({ body: { identifier: "student@example.com", password: "password-kuat" } }, res);
    } finally {
      console.error = originalError;
    }

    expect(res.status).toHaveBeenCalledWith(500);
  });

  test("login mengembalikan 500 ketika query database gagal", async () => {
    pool.query.mockRejectedValue(new Error("database unavailable"));
    const res = createResponse();
    const originalError = console.error;
    console.error = jest.fn();

    try {
      await login({ body: { identifier: "student@example.com", password: "password-kuat" } }, res);
    } finally {
      console.error = originalError;
    }

    expect(res.status).toHaveBeenCalledWith(500);
  });

  test("register mengembalikan 500 untuk kegagalan database non-duplikat", async () => {
    pool.query.mockRejectedValue(new Error("database unavailable"));
    const res = createResponse();
    const originalError = console.error;
    console.error = jest.fn();

    try {
      await register({
        body: { username: "student_01", email: "student@example.com", password: "password-kuat" },
      }, res);
    } finally {
      console.error = originalError;
    }

    expect(res.status).toHaveBeenCalledWith(500);
  });

  test("middleware mengembalikan 500 ketika JWT secret tidak dikonfigurasi", () => {
    delete process.env.JWT_SECRET;
    const req = { headers: { authorization: "Bearer some-token" } };
    const res = createResponse();
    const next = jest.fn();

    authenticateToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(next).not.toHaveBeenCalled();
  });

  test("middleware menolak skema Authorization selain Bearer", () => {
    const req = { headers: { authorization: "Basic abc123" } };
    const res = createResponse();
    const next = jest.fn();

    authenticateToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("middleware menolak JWT dengan issuer yang salah", () => {
    const token = jwt.sign(
      { sub: "7", role: "user" },
      process.env.JWT_SECRET,
      { issuer: "another-api" }
    );
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createResponse();
    const next = jest.fn();

    authenticateToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("requireRole menolak request tanpa identitas terverifikasi", () => {
    const middleware = requireRole("admin");
    const req = { auth: undefined };
    const res = createResponse();
    const next = jest.fn();

    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test("me mengembalikan profil pengguna yang ditemukan", async () => {
    pool.query.mockResolvedValue({
      rows: [{ id: 7, username: "student_01", email: "student@example.com", role: "user" }],
    });
    const res = createResponse();

    await me({ auth: { sub: "7" } }, res);

    expect(pool.query).toHaveBeenCalledWith(expect.stringContaining("WHERE id = $1"), ["7"]);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json.mock.calls[0][0].user.id).toBe(7);
  });

  test("me mengembalikan 404 jika profil tidak ditemukan", async () => {
    pool.query.mockResolvedValue({ rows: [] });
    const res = createResponse();

    await me({ auth: { sub: "999" } }, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  test("me mengembalikan 500 jika query profil gagal", async () => {
    pool.query.mockRejectedValue(new Error("database unavailable"));
    const res = createResponse();
    const originalError = console.error;
    console.error = jest.fn();

    try {
      await me({ auth: { sub: "7" } }, res);
    } finally {
      console.error = originalError;
    }

    expect(res.status).toHaveBeenCalledWith(500);
  });

});
