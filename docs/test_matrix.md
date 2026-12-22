# Test Case Matrix T4 — Audit Remediation

Dokumen ini merupakan matriks terperinci yang dipetakan dari nama test aktual dalam source code pada branch `fix/t4-audit-remediation`. Status PASS didasarkan pada CI Pull Request Run #156: https://github.com/errin-2413020136/TIF2001-6-ChiLaChiLo/actions/runs/50941250220.

## Hasil Run #156

| Lapisan | File | Jumlah | Hasil |
|---|---|---:|---|
| Frontend | `client/src/utils/authValidation.test.js` | 14 | 14 pass, 0 fail |
| Backend validation | `server/tests/auth.validation.test.js` | 13 | 13 pass |
| Backend auth/RBAC | `server/tests/auth.controller.test.js` | 23 | 23 pass |
| Backend inventory | `server/tests/inventory.controller.test.js` | 24 | 24 pass |
| **Total** | **4 file** | **74** | **74 pass, 0 fail** |

## A. Frontend — 14 skenario

| ID | File implementasi | Skenario aktual | Input/kondisi | Jenis | Expected result | Status Run #156 |
|---|---|---|---|---|---|---|
| FE-010 | `client/src/utils/authValidation.test.js` | Registrasi valid | Positive | username griseldi; email user@example.com; password dan konfirmasi sama | Tidak ada error validasi | PASS |
| FE-011 | `client/src/utils/authValidation.test.js` | Email tidak valid | Negative | email not-an-email | Pesan validasi email | PASS |
| FE-012 | `client/src/utils/authValidation.test.js` | Password kurang dari 8 karakter | Boundary / Negative | password short | Pesan minimal 8 karakter | PASS |
| FE-013 | `client/src/utils/authValidation.test.js` | Konfirmasi password berbeda | Negative | confirmPassword berbeda | Pesan konfirmasi tidak sama | PASS |
| FE-014 | `client/src/utils/authValidation.test.js` | Username kurang dari 3 karakter | Boundary / Negative | username ab | Pesan username tidak valid | PASS |
| FE-015 | `client/src/utils/authValidation.test.js` | Username tepat 3 karakter | Boundary / Positive | username abc | Diterima tanpa error | PASS |
| FE-016 | `client/src/utils/authValidation.test.js` | Username 31 karakter | Boundary / Negative | username a diulang 31 kali | Pesan username tidak valid | PASS |
| FE-017 | `client/src/utils/authValidation.test.js` | Login valid tanpa field register | Positive | mode login, email valid, password password123 | Tidak ada error | PASS |
| FE-018 | `client/src/utils/authValidation.test.js` | Email login tidak valid | Negative | email bad | Pesan email tidak valid | PASS |
| FE-019 | `client/src/utils/authValidation.test.js` | Email dengan spasi tepi | Boundary / Positive |  user@example.com  | Email di-trim dan diterima | PASS |
| FE-0110 | `client/src/utils/authValidation.test.js` | Password tepat 8 karakter | Boundary / Positive | password 12345678 | Diterima | PASS |
| FE-0111 | `client/src/utils/authValidation.test.js` | Konten halaman Login | Positive | getAuthPageContent(login) | Model halaman login dan teks sesuai | PASS |
| FE-0112 | `client/src/utils/authValidation.test.js` | Konten halaman Register | Positive | getAuthPageContent(register) | Model halaman register dan teks sesuai | PASS |
| FE-0113 | `client/src/utils/authValidation.test.js` | Label tombol idle/loading | Boundary | loading false/true, login/register | Label Masuk/Buat akun/Memproses sesuai state | PASS |

## B. Backend — 60 skenario

### B1. Validasi registrasi — 13 skenario

| ID | File implementasi | Skenario aktual | Input/kondisi | Jenis | Expected result | Status Run #156 |
|---|---|---|---|---|---|---|
| BE-010 | `server/tests/auth.validation.test.js` | Normalisasi string | Positive |   errin   | String errin | PASS |
| BE-011 | `server/tests/auth.validation.test.js` | Input bukan string | Negative | null dan 123 | String kosong; tanpa TypeError | PASS |
| BE-012 | `server/tests/auth.validation.test.js` | Data registrasi valid dan email uppercase | Positive | student_01, STUDENT@example.com, password-kuat | valid true; email menjadi lowercase | PASS |
| BE-013 | `server/tests/auth.validation.test.js` | Username di bawah 3 karakter | Boundary / Negative | username ab | valid false | PASS |
| BE-014 | `server/tests/auth.validation.test.js` | Username tepat 3 karakter | Boundary / Positive | username abc | valid true | PASS |
| BE-015 | `server/tests/auth.validation.test.js` | Username tepat 30 karakter | Boundary / Positive | 30 huruf a | valid true | PASS |
| BE-016 | `server/tests/auth.validation.test.js` | Username 31 karakter | Boundary / Negative | 31 huruf a | valid false | PASS |
| BE-017 | `server/tests/auth.validation.test.js` | Username mengandung spasi | Negative | user name | valid false | PASS |
| BE-018 | `server/tests/auth.validation.test.js` | Email tidak valid | Negative | bukan-email | valid false dan pesan format | PASS |
| BE-019 | `server/tests/auth.validation.test.js` | Password 7 karakter | Boundary / Negative | 1234567 | valid false | PASS |
| BE-0110 | `server/tests/auth.validation.test.js` | Password tepat 72 karakter | Boundary / Positive | 72 huruf a | valid true | PASS |
| BE-0111 | `server/tests/auth.validation.test.js` | Password 73 karakter | Boundary / Negative | 73 huruf a | valid false | PASS |
| BE-0112 | `server/tests/auth.validation.test.js` | Payload kosong/null | Negative | {} dan null | valid false | PASS |

### B2. Autentikasi dan otorisasi — 23 skenario (BE-10–BE-16 adalah baseline audit; BE-26–BE-41 adalah skenario tambahan)

| ID | File implementasi | Skenario aktual | Input/kondisi | Jenis | Expected result | Status Run #156 |
|---|---|---|---|---|---|---|
| BE-140 | `server/tests/auth.controller.test.js` | Register input tidak valid | Negative | username x, email invalid, password 123 | HTTP 400; database tidak dipanggil | PASS |
| BE-141 | `server/tests/auth.controller.test.js` | JWT secret hilang sebelum register | Negative | JWT_SECRET unset; data registrasi valid | HTTP 500; database tidak dipanggil | PASS |
| BE-142 | `server/tests/auth.controller.test.js` | Register valid | Positive | data valid; mock insert mengembalikan user | bcrypt.hash dipanggil cost 12; HTTP 201; token tersedia | PASS |
| BE-143 | `server/tests/auth.controller.test.js` | Username/email duplikat | Negative | DB error code 23505 | HTTP 409 | PASS |
| BE-144 | `server/tests/auth.controller.test.js` | Login akun tidak ditemukan | Negative | identifier unknown@example.com | HTTP 401; bcrypt.compare tidak dipanggil | PASS |
| BE-145 | `server/tests/auth.controller.test.js` | Request tanpa Bearer token | Negative | Authorization tidak ada | HTTP 401; next tidak dipanggil | PASS |
| BE-146 | `server/tests/auth.controller.test.js` | JWT valid dan issuer sesuai | Positive | JWT subject 7, role user, issuer softdev-api | req.auth.sub=7; next dipanggil | PASS |
| BE-147 | `server/tests/auth.controller.test.js` | JWT expired | Negative / Boundary | expiresIn -1 | HTTP 401; next tidak dipanggil | PASS |
| BE-148 | `server/tests/auth.controller.test.js` | Signature JWT salah | Negative | token ditandatangani wrong secret | HTTP 401; next tidak dipanggil | PASS |
| BE-149 | `server/tests/auth.controller.test.js` | User role tidak boleh akses admin | Negative / Authorization | req.auth.role user; requireRole admin | HTTP 403; next tidak dipanggil | PASS |
| BE-1410 | `server/tests/auth.controller.test.js` | Role admin diizinkan | Positive / Authorization | req.auth.role admin; requireRole admin | next dipanggil | PASS |
| BE-1411 | `server/tests/auth.controller.test.js` | Password salah untuk user yang ditemukan | Negative | akun ada; bcrypt.compare false | HTTP 401 | PASS |
| BE-1412 | `server/tests/auth.controller.test.js` | Login sukses | Positive | akun ada; bcrypt.compare true | HTTP 200; token tersedia | PASS |
| BE-1413 | `server/tests/auth.controller.test.js` | JWT secret hilang setelah kredensial valid | Negative | akun dan password benar; JWT_SECRET unset | HTTP 500 | PASS |
| BE-1414 | `server/tests/auth.controller.test.js` | Query DB login gagal | Negative / Error | pool.query reject | HTTP 500 | PASS |
| BE-1415 | `server/tests/auth.controller.test.js` | Register DB error non-duplikat | Negative / Error | pool.query reject error biasa | HTTP 500 | PASS |
| BE-1416 | `server/tests/auth.controller.test.js` | JWT secret hilang saat middleware | Negative / Configuration | Authorization Bearer tersedia; secret unset | HTTP 500; next tidak dipanggil | PASS |
| BE-1417 | `server/tests/auth.controller.test.js` | Skema Authorization bukan Bearer | Negative | Authorization Basic abc123 | HTTP 401 | PASS |
| BE-1418 | `server/tests/auth.controller.test.js` | Issuer JWT salah | Negative | issuer another-api | HTTP 401; next tidak dipanggil | PASS |
| BE-1419 | `server/tests/auth.controller.test.js` | Tanpa req.auth pada requireRole | Negative / Authorization | req.auth undefined | HTTP 403; next tidak dipanggil | PASS |
| BE-1420 | `server/tests/auth.controller.test.js` | Profil user ditemukan | Positive | sub 7 dan DB mengembalikan user | HTTP 200; profile id 7 | PASS |
| BE-1421 | `server/tests/auth.controller.test.js` | Profil tidak ditemukan | Negative | sub 999; DB rows kosong | HTTP 404 | PASS |
| BE-1422 | `server/tests/auth.controller.test.js` | Query profile gagal | Negative / Error | pool.query reject | HTTP 500 | PASS |

### B3. Inventaris dan transaksi — 24 skenario (BE-17–BE-21 adalah baseline audit; BE-42–BE-60 adalah skenario tambahan)

| ID | File implementasi | Skenario aktual | Input/kondisi | Jenis | Expected result | Status Run #156 |
|---|---|---|---|---|---|---|
| BE-370 | `server/tests/inventory.controller.test.js` | List produk cabang default | Positive | query kosong; DB mengembalikan branch dan satu produk | HTTP 200; item dikembalikan | PASS |
| BE-371 | `server/tests/inventory.controller.test.js` | Penyesuaian stok negatif | Boundary / Negative | stock -1 | HTTP 400; transaksi tidak dibuka | PASS |
| BE-372 | `server/tests/inventory.controller.test.js` | Penyesuaian stok valid dan movement | Positive / Transaction | stock 20; database transaction mock | BEGIN; SELECT FOR UPDATE; movement tercatat; COMMIT; HTTP 200 | PASS |
| BE-373 | `server/tests/inventory.controller.test.js` | Keranjang penjualan kosong | Negative | items kosong/tidak ada | HTTP 400; transaksi tidak dibuka | PASS |
| BE-374 | `server/tests/inventory.controller.test.js` | Stok penjualan tidak mencukupi | Negative / Transaction | stock 1; quantity 2 | ROLLBACK; HTTP 409; koneksi dilepas | PASS |
| BE-375 | `server/tests/inventory.controller.test.js` | branchId produk tidak valid | Negative | branchId abc | HTTP 404; query DB tidak dipanggil | PASS |
| BE-376 | `server/tests/inventory.controller.test.js` | Daftar bahan baku cabang | Positive | branchId 1; satu bahan baku | HTTP 200; bahan dikembalikan | PASS |
| BE-377 | `server/tests/inventory.controller.test.js` | Limit daftar sales dibatasi 100 | Boundary | limit 150 | Query limit 100; HTTP 200 | PASS |
| BE-378 | `server/tests/inventory.controller.test.js` | Daftar cabang | Positive | DB mengembalikan satu cabang | HTTP 200; item dikembalikan | PASS |
| BE-379 | `server/tests/inventory.controller.test.js` | ID branchSummary tidak valid | Negative | id abc | HTTP 400; query DB tidak dipanggil | PASS |
| BE-3710 | `server/tests/inventory.controller.test.js` | Ringkasan cabang tersedia | Positive | id 1; DB mengembalikan ringkasan | HTTP 200; branch summary tersedia | PASS |
| BE-3711 | `server/tests/inventory.controller.test.js` | Daftar shift cabang | Positive | branchId 1; satu shift | HTTP 200; shift dikembalikan | PASS |
| BE-3712 | `server/tests/inventory.controller.test.js` | Membuka shift baru | Positive | belum ada shift aktif | HTTP 201; shift baru dibuat | PASS |
| BE-3713 | `server/tests/inventory.controller.test.js` | Membuka shift saat shift lain aktif | Negative | DB menemukan shift aktif | HTTP 409; insert tidak dilakukan | PASS |
| BE-3714 | `server/tests/inventory.controller.test.js` | Riwayat pergerakan stok | Positive | branchId 1 dan limit 10 | HTTP 200; movement dikembalikan | PASS |
| BE-3715 | `server/tests/inventory.controller.test.js` | Menutup shift aktif | Positive | branchId 1; DB mengembalikan shift closed | HTTP 200; status closed | PASS |
| BE-3716 | `server/tests/inventory.controller.test.js` | Tidak ada shift aktif saat penutupan | Negative | update tidak mengembalikan baris | HTTP 409 | PASS |
| BE-3717 | `server/tests/inventory.controller.test.js` | Penyesuaian stok bahan baku pecahan | Boundary / Positive | stock 5.25 | HTTP 200; movement ingredient_id tercatat; COMMIT | PASS |
| BE-3718 | `server/tests/inventory.controller.test.js` | Query gagal saat penyesuaian stok | Negative / Error | query transaksi reject | ROLLBACK; HTTP 500; koneksi dilepas | PASS |
| BE-3719 | `server/tests/inventory.controller.test.js` | Metode pembayaran tidak didukung | Negative | paymentMethod crypto | HTTP 400; transaksi tidak dibuka | PASS |
| BE-3720 | `server/tests/inventory.controller.test.js` | Product ID duplikat pada keranjang | Negative / Boundary | productId 10 dua kali | HTTP 400; transaksi tidak dibuka | PASS |
| BE-3721 | `server/tests/inventory.controller.test.js` | Tidak ada shift aktif saat penjualan | Negative / Transaction | shift query kosong | ROLLBACK; HTTP 409 | PASS |
| BE-3722 | `server/tests/inventory.controller.test.js` | Produk tidak ditemukan | Negative / Transaction | product query rows kosong | ROLLBACK; HTTP 404 | PASS |
| BE-3723 | `server/tests/inventory.controller.test.js` | Penjualan berhasil | Positive / Transaction | produk stock 10; qty 2; shift aktif | HTTP 201; stok jadi 8; COMMIT | PASS |

## C. Batas klaim pengujian

- Seluruh 74 test adalah unit test. Suite controller backend menggunakan mock untuk database; ini tidak membuktikan query berjalan pada PostgreSQL sungguhan.
- Coverage backend dihitung khusus controller dan utilities (`server/jest.config.cjs`), bukan seluruh berkas `server/src`.
- Run #156 adalah PR-triggered run. Ketiga job (client, server, CI Required) berstatus success.
- Uji merge-blocking pada tombol merge belum dapat diklaim karena ruleset `main` belum diaktifkan oleh admin repository.