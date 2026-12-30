# T5 — Matriks Verifikasi End-to-End dan Bukti QA

Issue pelacakan: #64  
Pemilik area: DevOps / QA  
Status dokumen: rencana pengujian dan kriteria penerimaan; bukan laporan bahwa pengujian sudah lulus.

## 1. Tujuan dan aturan pencatatan

Dokumen ini menjadi checklist verifikasi integrasi frontend, backend, database, media storage, CI, dan alur Git untuk Tugas 5. Setiap skenario hanya boleh diubah menjadi **Lulus** setelah dijalankan pada environment yang dicatat. Unit test dengan mock tidak boleh dilaporkan sebagai bukti koneksi database atau layanan cloud.

Catat untuk setiap eksekusi:
- tanggal dan environment (local/staging/production);
- commit SHA dan branch/PR;
- perintah atau langkah uji;
- hasil aktual (status HTTP, hasil UI, jumlah test);
- tautan run CI atau bukti yang tidak memuat token, password, maupun data pribadi.

## 2. Matriks pengujian

| ID | Area | Skenario | Hasil yang diharapkan | Bukti wajib | Status awal |
|---|---|---|---|---|---|
| E2E-01 | Auth | Login dengan akun uji yang sah | UI menerima token dan berpindah ke halaman aplikasi | Network response tersamarkan + rekaman UI | Belum diuji |
| E2E-02 | Auth | Request endpoint terlindungi tanpa token | API mengembalikan 401 | curl/Postman tanpa token | Belum diuji |
| E2E-03 | Data bisnis | Baca daftar produk/bahan dari API | Data berasal dari PostgreSQL, bukan array hard-coded | Network response + query/record uji | Belum diuji |
| E2E-04 | CRUD | Tambah, ubah, dan hapus entitas master yang memang didukung API | Perubahan persisten setelah refresh | Request/response dan bukti data DB sebelum-sesudah | Belum diuji |
| E2E-05 | Transaksi | Buat penjualan dengan stok cukup | Penjualan tersimpan dan stok berkurang konsisten | Response API, transaksi DB, UI | Belum diuji |
| E2E-06 | Transaksi | Buat penjualan dengan stok tidak cukup | Transaksi ditolak dan stok tidak berubah | Response gagal dan bukti DB | Belum diuji |
| E2E-07 | Audit stok | Penyesuaian stok | Saldo dan stock movement konsisten | Response API dan record movement | Belum diuji |
| E2E-08 | CORS | Request dari origin deployment yang diizinkan | Header CORS sesuai allowlist | DevTools Network / curl Origin | Belum diuji |
| E2E-09 | CORS | Preflight OPTIONS dari origin yang diizinkan | Preflight sukses dengan method/header yang dibutuhkan | Response OPTIONS | Belum diuji |
| E2E-10 | CORS | Request dari origin yang tidak diizinkan | Browser tidak mendapat izin CORS | Response header untuk origin asing | Belum diuji |
| E2E-11 | Media | Upload file valid ke cloud storage | File tersimpan dan URL dapat diakses sesuai kebijakan | Response upload dan dashboard provider tanpa secret | Belum diuji |
| E2E-12 | Media | Upload tipe/ukuran file terlarang | API menolak file dan tidak menyimpan objek | Response 4xx dan daftar objek | Belum diuji |
| E2E-13 | CI | Pull Request menuju main | Client checks, server checks, dan CI Required lulus | Link Actions run terbaru | Belum diuji |
| E2E-14 | Git | Konflik nyata diselesaikan pada feature branch | Konflik tercatat, hasil resolusi ditinjau, test lulus | commit history, PR diff, dan catatan konflik asli | Belum ada bukti |

### Catatan cakupan API

Route backend yang teramati pada `server/src/routes/inventory.routes.js` saat penyusunan dokumen meliputi:
- GET `/products` dan GET `/ingredients`;
- PATCH `/products/:id/stock` dan PATCH `/ingredients/:id/stock`;
- POST/GET `/sales`;
- GET `/stock-movements`;
- GET `/branches` dan GET `/branches/:id/summary`;
- GET `/shifts`, POST `/shifts/open`, PATCH `/shifts/active/close`.

Route yang teramati tersebut belum membuktikan endpoint create/update/delete untuk master produk atau bahan baku. Jangan menguji atau menyatakan CRUD lengkap sebelum kontrak API yang benar tersedia. Perlu koordinasi dengan pemilik backend/frontend untuk memastikan operasi master data yang benar-benar didukung.

## 3. Konfigurasi deployment dan secret

Nama konfigurasi yang perlu disepakati dan didokumentasikan (nilai hanya di secret manager, tidak di repository):
- `DATABASE_URL` — koneksi PostgreSQL.
- `JWT_SECRET` dan `JWT_EXPIRES_IN` — autentikasi.
- `CORS_ORIGINS` — daftar origin frontend yang diizinkan, dipisahkan koma.
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`, dan `SUPABASE_SIGNED_URL_TTL` — Supabase Storage; service role key hanya di backend secret manager.

Jangan menambahkan kredensial asli ke `.env.example`, source code, issue, PR, maupun log CI. Jangan memberi secret produksi kepada workflow yang menjalankan kode dari fork atau PR yang tidak tepercaya. Provider yang dikonfirmasi tim: Supabase Storage. Implementasi endpoint upload ada pada `POST /api/v1/media/images`; panduan setup ada di `docs/supabase_storage_t5.md`.

## 4. Gerbang CI dan branch protection

Workflow `.github/workflows/ci.yml` saat ini menjalankan:
1. Client lint, unit test, dan production build.
2. Server lint, unit test dengan coverage, dan pemeriksaan sintaks.
3. Job agregat `CI Required`.

Temuan konfigurasi saat audit: client memakai `npm ci`, sedangkan server memakai `npm install` karena lockfile server belum tersedia. Tindak lanjut yang disarankan:
- backend owner menghasilkan dan menguji `server/package-lock.json`;
- setelah lockfile ada, ubah install server ke `npm ci`;
- jalankan workflow pada PR menuju `main` dan simpan link run aktual;
- pemilik/admin mengaktifkan ruleset `main`, mewajibkan PR, minimal satu approval, dan status check `CI Required`;
- verifikasi aturan dari PR uji; dokumentasi saja bukan bukti enforcement.

## 5. Resolusi konflik Git

Jika konflik terjadi secara alami:
1. Catat branch sumber dan branch target serta commit basis.
2. Lakukan fetch dan integrasikan perubahan terbaru ke feature branch.
3. Selesaikan marker konflik dengan mempertahankan perilaku yang disepakati pemilik kode.
4. Jalankan lint, unit test, dan test terkait file yang berubah.
5. Commit hasil resolusi dengan pesan yang menjelaskan konflik.
6. Minta reviewer memeriksa diff sebelum merge.

Jangan membuat konflik buatan hanya untuk mengklaim keberhasilan tugas. Jika belum ada konflik nyata, tulis **belum ada bukti konflik aktual** dan jelaskan prosedur penanganannya.

## 6. Ringkasan status saat dokumen dibuat

| Komponen | Status berbasis inspeksi repository |
|---|---|
| CI frontend/backend | Workflow tersedia; status terbaru harus dibuktikan dengan run baru |
| Lockfile backend | Belum ditemukan pada root server saat inspeksi |
| API operasional backend | Route tersedia untuk daftar, stok, transaksi, cabang, dan shift |
| Integrasi UI ke API bisnis | Belum cukup bukti dari service autentikasi yang diperiksa |
| CRUD master lengkap | Belum terbukti pada route yang diperiksa |
| PostgreSQL runtime E2E | Belum terbukti oleh unit test mock |
| CORS allowlist | Middleware exact-origin ditambahkan; hasil preflight dan deployment belum diuji |
| Cloud media storage | Endpoint Supabase Storage ditambahkan; koneksi project dan upload runtime belum diuji |
| Branch protection | Perlu verifikasi aktual di Settings oleh admin |
| Konflik Git aktual | Belum ada bukti yang diverifikasi pada audit ini |

## 7. Kriteria penutupan Issue #64

Issue hanya dapat ditutup setelah bukti E2E, CORS, cloud media, CI terbaru, branch protection, dan status resolusi konflik dicatat dengan jujur. Jika suatu skenario tidak relevan atau tidak didukung kontrak API, jelaskan alasan dan sepakati cakupan penggantinya bersama dosen/tim.


## 8. Pembaruan setelah implementasi Supabase

Pada branch `feat/devops-supabase-storage-t5` telah ditambahkan:
- `POST /api/v1/media/images` dengan JWT Bearer;
- upload ke bucket private melalui Supabase Storage SDK;
- validasi JPEG/PNG/WebP berdasarkan MIME dan signature file;
- batas satu file dan 5 MB;
- object path UUID dan signed URL sementara;
- CORS exact-origin dari `CORS_ORIGINS`;
- dokumentasi setup dan skenario verifikasi di `docs/supabase_storage_t5.md`.

Status E2E-08 sampai E2E-12 tetap **Belum diuji** sampai bucket dan environment Supabase milik kelompok diisi dan request aktual dijalankan. Dependensi backend sudah ditambahkan pada `server/package.json`; lockfile server belum dibuat/diuji dalam sesi ini. Jangan menyatakan CI lulus sebelum workflow PR selesai.
