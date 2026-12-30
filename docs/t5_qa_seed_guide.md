# Panduan Seed Data dan Akun QA T5

## Lingkungan yang aman

Gunakan database lokal atau staging khusus QA. Jangan menjalankan seed pada production. Script hanya menambahkan cabang dan data dengan prefix `QA T5 -`; tidak menghapus data dan tidak mengubah record yang sudah ada.

## 1. Jalankan schema dan seed

Dari folder repository:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f server/database/schema.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f server/database/seed_t5_qa.sql
```

Jika menggunakan Supabase SQL Editor, buka file schema dan seed lalu jalankan berurutan pada project QA/staging. Pastikan project yang dipilih benar.

Seed menyediakan:
- 1 cabang khusus `Cabang QA T5`;
- produk dengan stok 20, 2, dan 0;
- bahan baku normal, di bawah minimum, dan habis;
- 1 shift aktif untuk transaksi QA.

Verifikasi hasil melalui query yang ada di bagian akhir file SQL. Jalankan seed ulang untuk memastikan jumlah data tidak bertambah duplikat.

## 2. Buat akun QA melalui API

Jalankan backend, lalu buat akun khusus QA. Ganti email dengan alamat uji milik tim dan simpan password pada password manager tim; jangan commit kredensial.

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"qa_t5_demo","email":"qa-t5@example.test","password":"GantiPassword-QA-2026!"}'
```

Gunakan token dari respons untuk request berikutnya. Akun ini dibuat oleh endpoint register sehingga password diproses dengan bcrypt. Jika username/email sudah ada, gunakan akun QA yang telah dibuat dan login melalui `POST /api/v1/auth/login`. Jangan gunakan akun pribadi atau akun admin production.

## 3. Ambil ID cabang dan produk

```bash
curl http://localhost:5000/api/v1/branches \
  -H "Authorization: Bearer <JWT>"
```

```bash
curl "http://localhost:5000/api/v1/products?branchId=<BRANCH_ID>" \
  -H "Authorization: Bearer <JWT>"
```

Gunakan ID produk dari respons, jangan mengasumsikan ID selalu sama pada semua database.

## 4. Skenario transaksi

### Transaksi berhasil

Pilih produk QA dengan stok 20, lalu kirim kuantitas 2:

```bash
curl -X POST http://localhost:5000/api/v1/sales \
  -H "Authorization: Bearer <JWT>" \
  -H "Content-Type: application/json" \
  -d '{"branchId":<BRANCH_ID>,"paymentMethod":"cash","items":[{"productId":<PRODUCT_ID_STOK_CUKUP>,"quantity":2}]}'
```

Hasil yang diharapkan: HTTP 201; total transaksi sesuai harga x kuantitas; stok turun 2; record penjualan, sale item, dan stock movement tercatat.

### Stok tidak mencukupi

Pilih produk dengan stok 2, lalu minta kuantitas 3. Hasil yang diharapkan: HTTP 409 dan tidak ada perubahan stok atau record transaksi.

### Produk stok nol

Pilih produk dengan stok 0, lalu minta kuantitas 1. Hasil yang diharapkan: HTTP 409 dan tidak ada transaksi tersimpan.

## 5. Verifikasi hasil

```bash
curl "http://localhost:5000/api/v1/sales?branchId=<BRANCH_ID>" \
  -H "Authorization: Bearer <JWT>"
curl "http://localhost:5000/api/v1/stock-movements?branchId=<BRANCH_ID>" \
  -H "Authorization: Bearer <JWT>"
curl "http://localhost:5000/api/v1/branches/<BRANCH_ID>/summary" \
  -H "Authorization: Bearer <JWT>"
```

Bandingkan stok sebelum dan sesudah transaksi serta pastikan transaksi gagal tidak menambah record. Simpan response aktual dan waktu pengujian untuk laporan.

## 6. Pembersihan

Data QA dipisahkan dengan nama `QA T5 - ...`. Jangan menjalankan perintah DELETE massal tanpa memeriksa relasi foreign key. Jika data perlu dibersihkan, lakukan hanya pada database QA setelah ekspor/cadangan dan persetujuan pemilik database; bersihkan transaksi terkait terlebih dahulu, baru produk/bahan baku dan cabang.

## Catatan batasan

Script ini tidak membuat transaksi contoh otomatis agar penilaian transaksi dilakukan melalui API sebenarnya dan jejak transaksi tetap autentik. Script juga tidak membuat akun dengan password hard-coded. Semua status pengujian harus dicatat berdasarkan response dan database aktual.
