# Integrasi Supabase Storage — T5

## Tujuan dan batas implementasi

Backend menyediakan endpoint upload gambar ke Supabase Storage. Endpoint memakai token JWT aplikasi, memori sementara untuk file upload, validasi MIME dan signature file, batas ukuran 5 MB, nama objek acak, bucket private, serta signed URL dengan masa berlaku terbatas.

Implementasi ini adalah fondasi integrasi layanan media. Integrasi belum dianggap terbukti end-to-end sebelum project Supabase nyata dikonfigurasi dan pengujian upload berhasil dilakukan.

## 1. Konfigurasi Supabase

1. Buka project Supabase milik kelompok.
2. Masuk ke **Storage** lalu buat bucket bernama sesuai `SUPABASE_STORAGE_BUCKET` (contoh: `chi-lachilo-media`).
3. Atur bucket sebagai **Private**. Jangan mengaktifkan public access untuk bucket ini.
4. Salin Project URL dan secret key dari pengaturan API project.
5. Simpan nilai hanya pada environment backend/hosting secrets. Jangan pernah menaruh service_role key pada source code, repository, frontend Vite, atau variabel berawalan `VITE_`.

Environment backend:

| Nama | Keterangan |
|---|---|
| `SUPABASE_URL` | Project URL Supabase |
| `SUPABASE_SECRET_KEY` | Secret service role untuk backend saja |
| `SUPABASE_STORAGE_BUCKET` | Nama bucket private |
| `SUPABASE_SIGNED_URL_TTL` | Masa berlaku signed URL dalam detik (60–3600) |
| `CORS_ORIGINS` | Daftar origin frontend dipisahkan koma |

Salin `server/.env.example` menjadi `server/.env`, lalu isi nilai lokal. File `.env` tidak boleh di-commit.

## 2. Endpoint upload

- Method: `POST`
- Path: `/api/v1/media/images`
- Authentication: `Authorization: Bearer <JWT>`
- Content-Type: `multipart/form-data`
- Field file: `file`
- Format diterima: JPEG, PNG, WebP (signature isi file juga diperiksa)
- Batas: satu file, maksimal 5 MB

Contoh:

```bash
curl -X POST http://localhost:5000/api/v1/media/images \
  -H "Authorization: Bearer <JWT>" \
  -F "file=@./contoh.png"
```

Respons sukses HTTP 201 berisi `bucket`, `path`, `signedUrl`, dan `expiresIn`. Simpan nilai `path` sebagai referensi objek pada data bisnis; signed URL bersifat sementara dan dapat dibuat ulang di backend ketika diperlukan.

## 3. Kontrol keamanan

- Service role key hanya digunakan pada server dan tidak dikirim ke browser.
- Endpoint mewajibkan JWT aplikasi.
- Bucket private; akses file diberikan melalui signed URL sementara.
- Nama file dibuat dengan UUID, bukan nama asli dari pengguna.
- MIME type dan signature JPEG/PNG/WebP diperiksa.
- File dibatasi 5 MB dan satu file per request.
- CORS memeriksa exact origin dari `CORS_ORIGINS`; jangan menggunakan wildcard untuk produksi.
- Error response tidak membocorkan kredensial atau detail internal Supabase.

## 4. Verifikasi yang wajib dilakukan tim

Tandai hasil hanya setelah pengujian aktual:

| ID | Skenario | Hasil yang diharapkan | Status |
|---|---|---|---|
| ST-01 | Upload tanpa JWT | HTTP 401 | Belum dijalankan |
| ST-02 | Upload tanpa file | HTTP 400 | Belum dijalankan |
| ST-03 | Upload file .txt atau MIME tak didukung | HTTP 415 | Belum dijalankan |
| ST-04 | Upload file dengan MIME gambar tetapi signature palsu | HTTP 415 | Belum dijalankan |
| ST-05 | Upload gambar lebih dari 5 MB | HTTP 413 | Belum dijalankan |
| ST-06 | Upload JPEG/PNG/WebP valid | HTTP 201 dan object muncul di bucket | Belum dijalankan |
| ST-07 | Akses signed URL sebelum kedaluwarsa | Gambar dapat dibuka | Belum dijalankan |
| ST-08 | Akses signed URL setelah kedaluwarsa | Akses ditolak | Belum dijalankan |
| ST-09 | Request dari origin yang diizinkan | CORS header sesuai origin | Belum dijalankan |
| ST-10 | Request dari origin yang tidak diizinkan | HTTP 403 | Belum dijalankan |

Bukti yang perlu disimpan: konfigurasi bucket private (tanpa menampilkan secret), request/response upload, object path pada Storage, hasil uji JWT/format/ukuran, serta pengujian CORS dari browser.

## 5. Catatan integrasi

Frontend perlu mengirim file sebagai FormData dengan nama field `file` dan header Authorization Bearer. Jangan menetapkan header Content-Type multipart secara manual pada browser karena boundary dibuat otomatis. Fitur CRUD produk/bahan dan transaksi tetap berada pada modul inventory; endpoint ini hanya menangani media.

Status: kode dan dokumentasi endpoint sudah ditambahkan pada branch kerja. Koneksi ke project Supabase, hasil pengujian runtime, dan bukti UI belum dikonfirmasi.


### Catatan API key Supabase (diperbarui 30 Desember 2026)

Gunakan `SUPABASE_SECRET_KEY` (`sb_secret_...`) sebagai pilihan utama untuk backend. Supabase menyatakan bahwa secret keys adalah pengganti service_role key lama dan bahwa kunci dengan hak akses tinggi harus tetap berada pada komponen server tepercaya. Kode menyediakan `SUPABASE_SERVICE_ROLE_KEY` hanya sebagai fallback migrasi untuk project lama; rencanakan penghapusannya sebelum deprecation awal 2027. Jangan pernah menaruh kedua jenis secret key pada frontend atau source control.
