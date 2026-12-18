# Tugas 4 - Otomasi Unit Testing dan GitHub Actions CI

## Identitas
- Mahasiswa: Errin Shafa' Otsama
- NPM: 2413020136
- Mata kuliah: Software Development (TIF2001)
- Kelompok / proyek: Kelompok 6 - ChiLa-Chillo
- Peran: Mhs 3 - DevOps & QA Specialist
- Platform: Web React, backend Node.js / Express
- Repository: https://github.com/errin-2413020136/TIF2001-6-ChiLaChiLo
- Branch T4: `chore/devops-ci-t4`
- Issue T4: #58

## 1. Tujuan dan ruang lingkup peran
Peran DevOps & QA memastikan setiap Pull Request menuju `main` menjalankan pemeriksaan kualitas client dan server secara otomatis. CI menjalankan linter, unit test, pemeriksaan sintaks JavaScript, dan build produksi client. Job gabungan `CI Required` menjadi kandidat required status check untuk ruleset `main`.

Pekerjaan ini memanfaatkan test yang memang sudah ada pada folder client dan server. Tugas DevOps pada T4 adalah mengintegrasikan runner tersebut ke pipeline, membuat hasilnya dapat ditelusuri, serta memastikan satu job gate gagal ketika salah satu pemeriksaan utama gagal.

## 2. Peta test suite yang tersedia

### Frontend
Runner: Node.js built-in test runner (`node --test` melalui `npm test`).
File: `client/src/utils/authValidation.test.js`.
Jumlah: 12 test.

| ID | Skenario | Jenis | Hasil yang diharapkan |
|---|---|---|---|
| FE-01 | Registrasi dengan data valid | Positive | Tidak ada pesan validasi |
| FE-02 | Email tidak valid | Negative | Validasi menolak email |
| FE-03 | Password kurang dari 8 karakter | Boundary / Negative | Validasi menolak password |
| FE-04 | Konfirmasi password berbeda | Negative | Validasi menolak konfirmasi |
| FE-05 | Username kosong / hanya spasi | Boundary / Negative | Validasi menolak username |
| FE-06 | Login dengan email dan password valid | Positive | Tidak ada pesan validasi |
| FE-07 | Login dengan email berformat salah | Negative | Validasi menolak email |
| FE-08 | Email dengan spasi tepi | Boundary | Spasi dibersihkan sebelum validasi |
| FE-09 | Password tepat 8 karakter | Boundary / Positive | Input diterima |
| FE-10 | Copy halaman Login | Positive | View model mengembalikan copy login yang benar |
| FE-11 | Copy halaman Register | Positive | View model mengembalikan copy register yang benar |
| FE-12 | Label tombol submit idle/loading | Boundary | Label sesuai mode dan status loading |

### Backend
Runner: Jest (`npm run test:coverage`).
Jumlah sumber test yang tersedia: 21 test pada tiga file.

| ID | File | Skenario terwakili | Jenis | Hasil yang diharapkan |
|---|---|---|---|---|
| BE-01 | `auth.validation.test.js` | Normalisasi string / input bukan string | Boundary / Negative | Input dinormalisasi dengan aman |
| BE-02 | `auth.validation.test.js` | Username terlalu pendek / karakter terlarang | Negative | Validasi menolak input |
| BE-03 | `auth.validation.test.js` | Email tidak valid | Negative | Validasi menolak email |
| BE-04 | `auth.validation.test.js` | Password kurang dari 8 / lebih dari 72 karakter | Boundary / Negative | Validasi menolak panjang di luar batas |
| BE-05 | `auth.validation.test.js` | Payload kosong/null | Negative | Validasi menolak payload |
| BE-06 | `auth.controller.test.js` | Register data valid | Positive | HTTP 201, password di-hash dan token diterbitkan |
| BE-07 | `auth.controller.test.js` | Register username/email duplikat | Negative | HTTP 409 |
| BE-08 | `auth.controller.test.js` | Login dengan akun tidak ditemukan | Negative | HTTP 401 |
| BE-09 | `auth.controller.test.js` | Akses tanpa Bearer token | Negative | HTTP 401 |
| BE-10 | `auth.controller.test.js` | JWT secret tidak tersedia | Negative | HTTP 500 terkendali, user tidak disimpan |
| BE-11 | `auth.controller.test.js` | Token valid dan role terpasang | Positive | Middleware memuat identitas dan melanjutkan |
| BE-12 | `inventory.controller.test.js` | List produk cabang default | Positive | HTTP 200 dan item dikembalikan |
| BE-13 | `inventory.controller.test.js` | Penyesuaian stok negatif | Boundary / Negative | HTTP 400 sebelum transaksi dibuka |
| BE-14 | `inventory.controller.test.js` | Penyesuaian stok valid dan movement dicatat | Positive | Transaksi commit, log pergerakan disimpan |
| BE-15 | `inventory.controller.test.js` | Keranjang penjualan kosong | Negative | HTTP 400 sebelum transaksi dibuka |
| BE-16 | `inventory.controller.test.js` | Stok tidak cukup saat penjualan | Negative | Transaksi rollback dan HTTP 409 |

Catatan: tabel ringkas di atas menunjukkan kelompok skenario utama yang relevan. Kode sumber test tetap menjadi acuan untuk menghitung test case Jest yang benar-benar dijalankan. Test backend memakai mock database; test tersebut tidak membuktikan koneksi PostgreSQL real.

## 3. Konfigurasi workflow

File: `.github/workflows/ci.yml`.

### Trigger
- `pull_request` ke branch `main` tanpa `paths` filter. Ini disengaja agar setiap PR memunculkan checks yang sama walaupun hanya mengubah dokumentasi.
- `push` ke `main`, `feat/**`, `fix/**`, dan `chore/**` untuk perubahan pada source, docs, atau workflow.
- `workflow_dispatch` untuk eksekusi manual.

### Job client
1. Checkout repository.
2. Setup Node.js 22 dengan npm dependency cache berdasarkan `client/package-lock.json`.
3. `npm ci`.
4. `npm run lint`.
5. `npm test` (Node.js built-in test runner).
6. `npm run build`.

### Job server
1. Checkout repository.
2. Setup Node.js 22.
3. Cache direktori unduhan npm berdasarkan hash `server/package.json`.
4. `npm install --no-audit --no-fund`.
5. `npm run lint`.
6. `npm run test:coverage` (Jest).
7. `node --check` untuk seluruh file JavaScript dalam `src/` dan `tests/`.
8. Unggah laporan coverage sebagai artifact `backend-coverage` jika tersedia.

Batasan dependency: folder server saat ini belum memiliki `package-lock.json`. Karena itu CI masih memakai `npm install`, bukan `npm ci`. Cache npm membantu mempercepat download namun tidak membuat resolusi dependensi backend deterministik. Backend owner perlu menambahkan dan mengelola lockfile pada perubahan backend terpisah.

### Gate
Job `CI Required` memakai `needs: [client-checks, server-checks]` dan `if: always()`. Job ini hanya sukses bila kedua job utama berstatus `success`. Pilih nama check **CI Required** pada ruleset `main`.

## 4. Perbaikan temuan lint untuk mengaktifkan test suite
Run #107 sampai #114 sebelumnya menunjukkan 13 error ESLint pada `server/src/controllers/inventory.controller.js` dan `server/tests/inventory.controller.test.js`. Temuan itu disebabkan aturan `curly: ["error", "all"]`: beberapa `if` dan satu `for` ditulis tanpa blok. Perubahan T4 menambahkan kurung kurawal pada statement tersebut saja; ekspresi kondisi, query, nilai, response, dan alur transaksi tidak diubah.

Tujuannya bukan melonggarkan lint, melainkan membuat standar lint yang sudah disepakati benar-benar dipatuhi sehingga unit test dapat dieksekusi setelah lint berhasil.

## 5. Pembuktian CI dan Quality Gate

Bukti historis:
- Run #58 (4 November 2026): success pada snapshot sebelum penambahan test inventaris. Client 12 test; server 16 test; server coverage 66.25% statements, 69.44% branches, 66.66% functions, 66.25% lines.
- Run #107-#114 (Desember 2026): client checks berhasil, tetapi backend lint gagal pada 13 temuan `curly`; gate `CI Required` gagal. Run-run tersebut merupakan bukti negatif bahwa gate menghalangi status hijau.

Bukti T4 terbaru:
- PR T4: https://github.com/errin-2413020136/TIF2001-6-ChiLaChiLo/pull/59
- Run CI: tautan Actions akan ditambahkan sesudah GitHub menyelesaikan workflow pada PR.
- Hasil count test dan coverage harus ditranskripsi dari log aktual; jangan mengira hasil test dari jumlah baris pada matriks.
- Screenshot lokal belum tersedia dari sesi ini. Jalankan perintah pada Bagian 6 di komputer lokal dan lampirkan tangkapan terminal asli bila pengajar meminta screenshot lokal.

### Status ruleset saat audit
Ruleset `main` (ID `23519957`) ditemukan, tetapi:
- `enforcement = disabled`
- `required_status_checks = []`
- aturan PR minimal satu approval sudah tersimpan, tetapi belum efektif karena enforcement disabled.

Dengan status tersebut, CI job sudah tersedia tetapi belum terbukti sebagai mandatory merge check. Pengaturan ini tidak dapat diaktifkan melalui perubahan YAML atau PR saja; pemilik/admin repository harus mengaktifkan ruleset melalui GitHub Settings. Sampai screenshot pengaturan aktif dan uji PR gagal tertahan tersedia, jangan menulis bahwa merge telah benar-benar dikunci oleh branch protection.

## 6. Perintah verifikasi lokal

Windows PowerShell:

Client:
```powershell
cd client
npm ci
npm run lint
npm test
npm run build
```

Backend:
```powershell
cd server
npm install
npm run lint
npm run test:coverage
Get-ChildItem src, tests -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
```

## 7. Referensi
- GitHub Actions workflow syntax: https://docs.github.com/actions/writing-workflows/workflow-syntax-for-github-actions
- GitHub Actions caching dependencies: https://docs.github.com/actions/using-workflows/caching-dependencies-to-speed-up-workflows
- actions/checkout releases: https://github.com/actions/checkout/releases
- actions/setup-node releases: https://github.com/actions/setup-node/releases
- actions/cache documentation: https://github.com/actions/cache
- actions/upload-artifact releases: https://github.com/actions/upload-artifact/releases
- Node.js test runner: https://nodejs.org/api/test.html
- Jest documentation: https://jestjs.io/docs/getting-started
- GitHub protected branches and rulesets: https://docs.github.com/repositories/configuring-branches-and-merges-in-your-repository
