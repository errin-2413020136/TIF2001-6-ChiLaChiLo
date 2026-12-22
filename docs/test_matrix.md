# Matriks Unit Testing T4 — ChiLa-Chillo

## Identitas dan sumber
- Proyek: Kelompok 6 — ChiLa-Chillo
- Peran DevOps-QA: Errin Shafa' Otsama (2413020136)
- Branch audit: `fix/t4-audit-remediation`
- CI Workflow: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)
- Pengujian berjalan di GitHub Actions Run #149: https://github.com/errin-2413020136/TIF2001-6-ChiLaChiLo/actions/runs/50940042357

Matriks ini dipetakan langsung dari empat file test yang dieksekusi oleh workflow. Status "PASS" merujuk pada run CI #149, bukan sekadar keberadaan file.

## Ringkasan hasil Run #149
| Lapisan | Runner | File test | Jumlah | Hasil |
|---|---|---|---:|---|
| Frontend | Node.js built-in `node --test` | `client/src/utils/authValidation.test.js` | 14 | 14 lulus, 0 gagal |
| Backend validasi | Jest | `server/tests/auth.validation.test.js` | 13 | 13 lulus |
| Backend autentikasi | Jest | `server/tests/auth.controller.test.js` | 23 | 23 lulus |
| Backend inventaris | Jest | `server/tests/inventory.controller.test.js` | 24 | 24 lulus |
| **Total** |  | **4 file** | **74** | **74 lulus, 0 gagal** |

## Frontend — 14 skenario
File: [authValidation.test.js](../client/src/utils/authValidation.test.js)

| ID | Lokasi implementasi | Nama skenario aktual | Jenis | Ekspektasi |
|---|---|---|---|---|
| FE-01 | client/src/utils/authValidation.test.js | accepts valid registration details | Positif | Validasi menerima data |
| FE-02 | client/src/utils/authValidation.test.js | rejects malformed email addresses | Negatif | Validasi menolak data |
| FE-03 | client/src/utils/authValidation.test.js | rejects passwords shorter than eight characters | Negatif | Validasi menolak data |
| FE-04 | client/src/utils/authValidation.test.js | rejects mismatched password confirmation | Negatif | Validasi menolak data |
| FE-05 | client/src/utils/authValidation.test.js | rejects usernames shorter than three characters | Negatif | Validasi menolak data |
| FE-06 | client/src/utils/authValidation.test.js | accepts a username with exactly three characters | Boundary | Hasil sesuai batas yang ditetapkan |
| FE-07 | client/src/utils/authValidation.test.js | rejects usernames longer than thirty characters | Negatif | Validasi menolak data |
| FE-08 | client/src/utils/authValidation.test.js | accepts valid login details without registration-only fields | Positif | Validasi menerima data |
| FE-09 | client/src/utils/authValidation.test.js | rejects malformed email on login too | Negatif | Validasi menolak data |
| FE-10 | client/src/utils/authValidation.test.js | trims email whitespace before checking its format | Boundary | Hasil sesuai batas yang ditetapkan |
| FE-11 | client/src/utils/authValidation.test.js | accepts a password with exactly eight characters | Boundary | Hasil sesuai batas yang ditetapkan |
| FE-12 | client/src/utils/authValidation.test.js | returns login page copy and switch action | Boundary | Hasil sesuai batas yang ditetapkan |
| FE-13 | client/src/utils/authValidation.test.js | returns registration page copy and switch action | Boundary | Hasil sesuai batas yang ditetapkan |
| FE-14 | client/src/utils/authValidation.test.js | shows submit label based on loading and form mode | Boundary | Hasil sesuai batas yang ditetapkan |

## Backend — 60 skenario
### Validasi — 13 skenario
File: [auth.validation.test.js](../server/tests/auth.validation.test.js)

| ID | Lokasi implementasi | Nama skenario aktual | Jenis | Ekspektasi |
|---|---|---|---|---|
| BE-01 | server/tests/auth.validation.test.js | menghapus spasi di awal dan akhir | Positif | Sesuai assertion pada test aktual |
| BE-02 | server/tests/auth.validation.test.js | menghasilkan string kosong untuk input bukan string | Positif | Sesuai assertion pada test aktual |
| BE-03 | server/tests/auth.validation.test.js | menerima data valid dan menormalkan email | Positif | Sesuai assertion pada test aktual |
| BE-04 | server/tests/auth.validation.test.js | menolak username kurang dari 3 karakter | Negatif | Sesuai assertion pada test aktual |
| BE-05 | server/tests/auth.validation.test.js | menerima username tepat 3 karakter | Positif | Sesuai assertion pada test aktual |
| BE-06 | server/tests/auth.validation.test.js | menerima username tepat 30 karakter | Positif | Sesuai assertion pada test aktual |
| BE-07 | server/tests/auth.validation.test.js | menolak username lebih dari 30 karakter | Negatif | Sesuai assertion pada test aktual |
| BE-08 | server/tests/auth.validation.test.js | menolak username dengan karakter terlarang | Negatif | Sesuai assertion pada test aktual |
| BE-09 | server/tests/auth.validation.test.js | menolak email yang tidak valid | Negatif | Sesuai assertion pada test aktual |
| BE-10 | server/tests/auth.validation.test.js | menolak password kurang dari 8 karakter | Negatif | Sesuai assertion pada test aktual |
| BE-11 | server/tests/auth.validation.test.js | menerima password tepat 72 karakter | Positif | Sesuai assertion pada test aktual |
| BE-12 | server/tests/auth.validation.test.js | menolak password lebih dari 72 karakter | Negatif | Sesuai assertion pada test aktual |
| BE-13 | server/tests/auth.validation.test.js | menolak input kosong atau null | Negatif | Sesuai assertion pada test aktual |

### Autentikasi dan otorisasi — 23 skenario
File: [auth.controller.test.js](../server/tests/auth.controller.test.js)

| ID | Lokasi implementasi | Nama skenario aktual | Jenis | Ekspektasi |
|---|---|---|---|---|
| BE-14 | server/tests/auth.controller.test.js | register menolak input tidak valid tanpa query database | Negatif | Sesuai assertion pada test aktual |
| BE-15 | server/tests/auth.controller.test.js | register menolak secret yang belum dikonfigurasi sebelum menyimpan user | Negatif | Sesuai assertion pada test aktual |
| BE-16 | server/tests/auth.controller.test.js | register menyimpan hash password dan mengembalikan token | Positif | Sesuai assertion pada test aktual |
| BE-17 | server/tests/auth.controller.test.js | register mengembalikan 409 ketika username atau email sudah digunakan | Positif | Sesuai assertion pada test aktual |
| BE-18 | server/tests/auth.controller.test.js | login menolak kredensial yang salah | Negatif | Sesuai assertion pada test aktual |
| BE-19 | server/tests/auth.controller.test.js | middleware menolak request tanpa Bearer token | Negatif | Sesuai assertion pada test aktual |
| BE-20 | server/tests/auth.controller.test.js | middleware menerima token valid | Positif | Sesuai assertion pada test aktual |
| BE-21 | server/tests/auth.controller.test.js | middleware menolak JWT yang sudah kedaluwarsa | Negatif | Sesuai assertion pada test aktual |
| BE-22 | server/tests/auth.controller.test.js | middleware menolak JWT dengan signature tidak valid | Negatif | Sesuai assertion pada test aktual |
| BE-23 | server/tests/auth.controller.test.js | requireRole menolak user biasa ketika role admin diwajibkan | Negatif | Sesuai assertion pada test aktual |
| BE-24 | server/tests/auth.controller.test.js | requireRole melanjutkan user dengan role yang diizinkan | Boundary / Positif | Sesuai assertion pada test aktual |
| BE-25 | server/tests/auth.controller.test.js | login menolak password salah untuk akun yang ditemukan | Negatif | Sesuai assertion pada test aktual |
| BE-26 | server/tests/auth.controller.test.js | login sukses menerbitkan JWT untuk password yang benar | Boundary / Positif | Sesuai assertion pada test aktual |
| BE-27 | server/tests/auth.controller.test.js | login mengembalikan 500 ketika JWT secret hilang setelah kredensial valid | Positif | Sesuai assertion pada test aktual |
| BE-28 | server/tests/auth.controller.test.js | login mengembalikan 500 ketika query database gagal | Negatif | Sesuai assertion pada test aktual |
| BE-29 | server/tests/auth.controller.test.js | register mengembalikan 500 untuk kegagalan database non-duplikat | Negatif | Sesuai assertion pada test aktual |
| BE-30 | server/tests/auth.controller.test.js | middleware mengembalikan 500 ketika JWT secret tidak dikonfigurasi | Positif | Sesuai assertion pada test aktual |
| BE-31 | server/tests/auth.controller.test.js | middleware menolak skema Authorization selain Bearer | Negatif | Sesuai assertion pada test aktual |
| BE-32 | server/tests/auth.controller.test.js | middleware menolak JWT dengan issuer yang salah | Negatif | Sesuai assertion pada test aktual |
| BE-33 | server/tests/auth.controller.test.js | requireRole menolak request tanpa identitas terverifikasi | Negatif | Sesuai assertion pada test aktual |
| BE-34 | server/tests/auth.controller.test.js | me mengembalikan profil pengguna yang ditemukan | Positif | Sesuai assertion pada test aktual |
| BE-35 | server/tests/auth.controller.test.js | me mengembalikan 404 jika profil tidak ditemukan | Negatif | Sesuai assertion pada test aktual |
| BE-36 | server/tests/auth.controller.test.js | me mengembalikan 500 jika query profil gagal | Negatif | Sesuai assertion pada test aktual |

### Inventaris dan transaksi — 24 skenario
File: [inventory.controller.test.js](../server/tests/inventory.controller.test.js)

| ID | Lokasi implementasi | Nama skenario aktual | Jenis | Ekspektasi |
|---|---|---|---|---|
| BE-37 | server/tests/inventory.controller.test.js | listProducts mengembalikan produk untuk cabang default | Positif | Sesuai assertion pada test aktual |
| BE-38 | server/tests/inventory.controller.test.js | adjustStock menolak stok negatif sebelum membuka transaksi | Negatif | Sesuai assertion pada test aktual |
| BE-39 | server/tests/inventory.controller.test.js | adjustStock menyimpan perubahan dan riwayat dalam satu transaksi | Positif | Sesuai assertion pada test aktual |
| BE-40 | server/tests/inventory.controller.test.js | createSale menolak keranjang kosong | Negatif | Sesuai assertion pada test aktual |
| BE-41 | server/tests/inventory.controller.test.js | createSale membatalkan transaksi ketika stok tidak cukup | Boundary / Positif | Sesuai assertion pada test aktual |
| BE-42 | server/tests/inventory.controller.test.js | listProducts menolak branchId yang tidak valid | Negatif | Sesuai assertion pada test aktual |
| BE-43 | server/tests/inventory.controller.test.js | listIngredients mengembalikan bahan baku untuk cabang yang diminta | Positif | Sesuai assertion pada test aktual |
| BE-44 | server/tests/inventory.controller.test.js | listSales membatasi limit maksimum menjadi 100 | Positif | Sesuai assertion pada test aktual |
| BE-45 | server/tests/inventory.controller.test.js | listBranches mengembalikan daftar cabang | Positif | Sesuai assertion pada test aktual |
| BE-46 | server/tests/inventory.controller.test.js | branchSummary menolak ID cabang yang tidak valid | Negatif | Sesuai assertion pada test aktual |
| BE-47 | server/tests/inventory.controller.test.js | branchSummary mengembalikan ringkasan cabang yang tersedia | Positif | Sesuai assertion pada test aktual |
| BE-48 | server/tests/inventory.controller.test.js | listShifts mengembalikan daftar shift cabang | Positif | Sesuai assertion pada test aktual |
| BE-49 | server/tests/inventory.controller.test.js | openShift membuat shift baru ketika belum ada shift aktif | Positif | Sesuai assertion pada test aktual |
| BE-50 | server/tests/inventory.controller.test.js | openShift menolak shift baru jika masih ada shift aktif | Negatif | Sesuai assertion pada test aktual |
| BE-51 | server/tests/inventory.controller.test.js | listStockMovements mengembalikan histori pergerakan stok | Positif | Sesuai assertion pada test aktual |
| BE-52 | server/tests/inventory.controller.test.js | closeActiveShift menutup shift yang sedang aktif | Positif | Sesuai assertion pada test aktual |
| BE-53 | server/tests/inventory.controller.test.js | closeActiveShift mengembalikan 409 jika tidak ada shift aktif | Positif | Sesuai assertion pada test aktual |
| BE-54 | server/tests/inventory.controller.test.js | adjustStock mendukung perubahan stok bahan baku pecahan | Positif | Sesuai assertion pada test aktual |
| BE-55 | server/tests/inventory.controller.test.js | adjustStock melakukan rollback dan memberi HTTP 500 ketika query gagal | Negatif | Sesuai assertion pada test aktual |
| BE-56 | server/tests/inventory.controller.test.js | createSale menolak metode pembayaran yang tidak didukung | Negatif | Sesuai assertion pada test aktual |
| BE-57 | server/tests/inventory.controller.test.js | createSale menolak productId duplikat sebelum transaksi dibuka | Negatif | Sesuai assertion pada test aktual |
| BE-58 | server/tests/inventory.controller.test.js | createSale mengembalikan 409 dan rollback ketika tidak ada shift aktif | Negatif | Sesuai assertion pada test aktual |
| BE-59 | server/tests/inventory.controller.test.js | createSale mengembalikan 404 dan rollback ketika produk tidak ditemukan | Negatif | Sesuai assertion pada test aktual |
| BE-60 | server/tests/inventory.controller.test.js | createSale menyimpan penjualan dan mengurangi stok dalam satu transaksi | Positif | Sesuai assertion pada test aktual |

## Cakupan boundary dan keamanan yang sudah ditambahkan
- Username frontend dan backend menggunakan aturan yang sama: 3–30 karakter, karakter yang diizinkan huruf, angka, titik, underscore, dan hyphen.
- Boundary username: 2 karakter ditolak; 3 karakter diterima; 30 karakter diterima; 31 karakter ditolak.
- Boundary password registrasi backend: di bawah 8 ditolak; tepat 72 diterima; 73 ditolak.
- JWT: token valid, kedaluwarsa, signature salah, issuer salah, header tanpa Bearer, dan secret hilang.
- RBAC: role yang tidak sesuai ditolak dengan HTTP 403; role sesuai dapat melanjutkan.
- Inventaris: input stok negatif, jumlah pecahan bahan baku, payment method tidak valid, productId duplikat, shift tidak tersedia, item tidak ada, stok tidak cukup, commit dan rollback transaksi.
- Batas yang tersisa: seluruh unit test backend masih memakai mock pool/database; integrasi PostgreSQL nyata, constraint DB, dan konkurensi transaksi memerlukan integration test terpisah. Test frontend menguji fungsi validasi dan view-model, bukan browser end-to-end.

## Perintah lokal — Windows PowerShell
Frontend:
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
npm ci
npm run lint
npm run test:coverage
Get-ChildItem src, tests -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
```

## Bukti CI dan coverage
Run #149: https://github.com/errin-2413020136/TIF2001-6-ChiLaChiLo/actions/runs/50940042357
- Frontend: 14/14 test pass; ESLint dan production build sukses.
- Backend: 3/3 suites dan 60/60 test pass; ESLint, `npm ci`, dan syntax check sukses.
- Backend coverage untuk `src/controllers/**/*.js` dan `src/utils/**/*.js`: 87.85% statements, 84.66% branches, 92.59% functions, 87.75% lines.
- Ambang Jest: 85% statements, 80% branches, 90% functions, dan 85% lines; semua terpenuhi.
- Job `CI Required`: sukses. Bukti ini membuktikan gate workflow sukses; ruleset GitHub `main` masih perlu diaktifkan oleh admin untuk menjadi mandatory merge restriction.

Artifact coverage: https://github.com/errin-2413020136/TIF2001-6-ChiLaChiLo/actions/runs/50940042357

