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
Jumlah: 21 test pada tiga file.

| ID | File | Test yang diuji | Jenis | Hasil yang diharapkan |
|---|---|---|---|---|
| BE-01 | `auth.validation.test.js` | Menghapus spasi di awal dan akhir | Boundary | Nilai dinormalisasi |
| BE-02 | `auth.validation.test.js` | Input bukan string menghasilkan string kosong | Negative | Tidak terjadi error tipe |
| BE-03 | `auth.validation.test.js` | Data valid dan email dinormalisasi | Positive | Data diterima |
| BE-04 | `auth.validation.test.js` | Username kurang dari 3 karakter | Boundary / Negative | Validasi menolak |
| BE-05 | `auth.validation.test.js` | Username mengandung karakter terlarang | Negative | Validasi menolak |
| BE-06 | `auth.validation.test.js` | Email tidak valid | Negative | Validasi menolak |
| BE-07 | `auth.validation.test.js` | Password kurang dari 8 karakter | Boundary / Negative | Validasi menolak |
| BE-08 | `auth.validation.test.js` | Password lebih dari 72 karakter | Boundary / Negative | Validasi menolak |
| BE-09 | `auth.validation.test.js` | Input kosong atau null | Negative | Validasi menolak |
| BE-10 | `auth.controller.test.js` | Register dengan input tidak valid tanpa query database | Negative | HTTP 400; database tidak dipanggil |
| BE-11 | `auth.controller.test.js` | Register ketika JWT secret belum dikonfigurasi | Negative | HTTP 500; user tidak disimpan |
| BE-12 | `auth.controller.test.js` | Register valid menyimpan hash password dan token | Positive | HTTP 201; password tersimpan sebagai hash |
| BE-13 | `auth.controller.test.js` | Username/email duplikat | Negative | HTTP 409 |
| BE-14 | `auth.controller.test.js` | Login dengan kredensial yang salah | Negative | HTTP 401 |
| BE-15 | `auth.controller.test.js` | Request tanpa Bearer token | Negative | HTTP 401; middleware menolak |
| BE-16 | `auth.controller.test.js` | Middleware menerima token valid | Positive | Identitas diverifikasi dan `next()` dipanggil |
| BE-17 | `inventory.controller.test.js` | List produk dari cabang default | Positive | HTTP 200; daftar item dikembalikan |
| BE-18 | `inventory.controller.test.js` | Penyesuaian stok negatif | Boundary / Negative | HTTP 400 sebelum transaksi dibuka |
| BE-19 | `inventory.controller.test.js` | Penyesuaian stok valid menyimpan movement dalam satu transaksi | Positive | Transaksi commit dan riwayat tercatat |
| BE-20 | `inventory.controller.test.js` | Keranjang penjualan kosong | Negative | HTTP 400 sebelum transaksi dibuka |
| BE-21 | `inventory.controller.test.js` | Stok tidak cukup pada penjualan | Negative | Transaksi rollback dan HTTP 409 |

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
- Run #58 (4 November 2026): success pada snapshot sebelum penambahan test inventaris. Client 12 test; server 16 test; coverage saat itu 66.25% statements, 69.44% branches, 66.66% functions, 66.25% lines.
- Run #107-#114 (Desember 2026): client checks berhasil, tetapi backend lint gagal pada 13 temuan `curly`; gate `CI Required` gagal. Temuan format tersebut telah diperbaiki di branch T4 dengan menambahkan braces saja, tanpa mengubah logika bisnis.

Bukti T4 terbaru:
- Issue T4: https://github.com/errin-2413020136/TIF2001-6-ChiLaChiLo/issues/58
- PR T4: https://github.com/errin-2413020136/TIF2001-6-ChiLaChiLo/pull/59
- Run #118 (push branch T4): https://github.com/errin-2413020136/TIF2001-6-ChiLaChiLo/actions/runs/50284220027 - success.
- Run #119 (Pull Request #59): https://github.com/errin-2413020136/TIF2001-6-ChiLaChiLo/actions/runs/50284376709 - success.
- Client Run #119: 12 test lulus, 0 gagal; ESLint dan production build berhasil.
- Backend Run #119: 3 test suites dan 21 test lulus, 0 gagal; ESLint dan syntax check berhasil; artifact coverage berhasil diunggah (ID 17221116874).
- Backend coverage Run #119: 47.77% statements, 56.44% branches, 44.44% functions, 47.75% lines. Coverage ini lebih rendah dari snapshot Run #58 karena suite backend kini mencakup test inventaris; angka coverage bukan bukti bahwa seluruh cabang logika sudah diuji.
- Job `CI Required`: success; log menyatakan seluruh required jobs sukses.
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
