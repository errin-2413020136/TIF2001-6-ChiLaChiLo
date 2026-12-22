# T41 — Dokumen Mandiri Tugas 4
## Otomasi Unit Testing dan GitHub Actions Continuous Integration (CI)

**Universitas Nusantara PGRI Kediri — Program Studi S1 Teknik Informatika — TIF2001**

| Identitas | Keterangan |
|---|---|
| Nama Mahasiswa | Errin Shafa' Otsama |
| NPM | 2413020136 |
| Kelompok / Aplikasi | Kelompok 6 — ChiLa-Chillo |
| Peran | Mhs 3 — DevOps & QA Specialist |
| Platform | Web React + Node.js / Express |
| Branch revisi audit | `fix/t4-audit-remediation` |
| Repository | https://github.com/errin-2413020136/TIF2001-6-ChiLaChiLo |
| Issue audit | #58 |
| CI final | Run #149 — https://github.com/errin-2413020136/TIF2001-6-ChiLaChiLo/actions/runs/50940042357 |

## Ringkasan Eksekutif

Dokumen ini merevisi T41 setelah Laporan Audit T42 memberi nilai 668/1000 (Cukup/Perlu Revisi). Perbaikan difokuskan pada konsistensi username, boundary test, uji JWT/RBAC, cakupan coverage dan threshold, lockfile backend, npm ci, action pinning SHA, timeout, concurrency, kelengkapan kode dan sitasi.

Run #149 menunjukkan 14/14 test frontend dan 60/60 test backend lulus; ketiga job CI sukses. Hasil ini berlaku pada branch audit, bukan bukti bahwa ruleset `main` sudah aktif atau bahwa merge-blocking telah diuji.

## 1. Hasil Audit T42 dan Tindak Lanjut

| Temuan Audit T42 | Tindakan Revisi | Bukti |
|---|---|---|
| Username frontend minimal 2, backend minimal 3 | Menyamakan frontend dan backend ke 3–30 karakter | `client/src/utils/authValidation.js`, `server/src/utils/auth.validation.js` |
| Boundary username/password belum simetris | Menambah test username 2/3/30/31 dan password 7/72/73 | `client/src/utils/authValidation.test.js`, `server/tests/auth.validation.test.js` |
| JWT expired/invalid, issuer salah dan HTTP 403 belum diuji | Menambah test expired, signature salah, issuer salah, Bearer salah dan RBAC 403 | `server/tests/auth.controller.test.js` |
| Test controller inventaris belum cukup | Menambah skenario produk, bahan, cabang, shift, stok, penjualan, rollback dan error | `server/tests/inventory.controller.test.js` |
| Coverage tidak memiliki threshold | Menetapkan Jest coverage threshold 85/80/90/85 | `server/jest.config.cjs` |
| Backend belum memiliki lockfile | Menghasilkan dan menyimpan `server/package-lock.json`; workflow memakai `npm ci` | `server/package-lock.json` |
| Workflow kurang hardening | Pin SHA, least privilege, timeout, concurrency dan trigger PR tanpa path filter | `.github/workflows/ci.yml` |
| YAML dan test aktual tidak ditampilkan | Menyertakan YAML utuh dan assertion test aktual pada Bagian 4–5 | Dokumen ini |
| Sitasi akademik tidak ada | Menambahkan sitasi dalam teks [1]–[7] dan tanggal akses | Bagian 7–8 |
| Ruleset belum aktif | Melaporkan status dengan jujur; aktivasi memerlukan admin | Bagian 6 |

## 2. Matriks Pengujian

Matriks lengkap 74 skenario, berisi ID, lokasi file, nama test aktual, klasifikasi dan ekspektasi, disimpan di [docs/test_matrix.md](../docs/test_matrix.md).

| Lapisan | File test | Skenario | Runner |
|---|---|---:|---|
| Frontend | `client/src/utils/authValidation.test.js` | 14 | Node.js built-in test runner |
| Backend validasi | `server/tests/auth.validation.test.js` | 13 | Jest |
| Backend autentikasi/RBAC | `server/tests/auth.controller.test.js` | 23 | Jest |
| Backend inventaris | `server/tests/inventory.controller.test.js` | 24 | Jest |
| **Total** | **4 file** | **74** | **Node test + Jest** |

Pengujian mencakup positive, negative dan boundary cases. Unit test backend masih menggunakan mock database; karena itu hasilnya tidak diklaim sebagai integration test PostgreSQL end-to-end.

## 3. Konsistensi Validasi Input dan Boundary

Frontend dan backend menerima username 3–30 karakter yang hanya memuat huruf, angka, titik, underscore atau hyphen. Username 2 karakter ditolak; 3 dan 30 karakter diterima; 31 karakter ditolak. Password registrasi backend harus 8–72 karakter; 7 dan 73 karakter ditolak, 72 diterima.

Kasus JWT meliputi token valid, expired, signature invalid, issuer salah, header tanpa Bearer dan secret yang hilang. RBAC menguji role yang tidak diizinkan (HTTP 403) dan role yang diizinkan. Ini menutup celah yang ditunjuk audit T42 pada halaman 3–6.

## 4. Konfigurasi GitHub Actions

Setiap Pull Request menuju `main` memicu workflow tanpa `paths` filter agar check tidak terlewat. Trigger push mencakup main, feat, fix, chore, test, refactor dan docs. Workflow memakai permission minimal `contents: read`; job berjalan pada Ubuntu 24.04 / Node 22, memiliki timeout dan concurrency, dan setiap action pihak ketiga dipin menggunakan commit SHA [1][2].

Client: `npm ci`, ESLint, `npm test` (Node.js Test Runner), dan `npm run build` [4][5][6]. Server: `npm ci --no-audit --no-fund`, ESLint, Jest dengan coverage, dan `node --check`. Cache server berdasarkan `server/package-lock.json`. `CI Required` memakai `needs` dan `if: always()`; job gagal bila salah satu job utama tidak sukses.

### Isi utuh `.github/workflows/ci.yml`

```yaml
name: Web CI

on:
  # Every PR targeting main must run checks. Do not add a paths filter here:
  # a skipped required workflow can leave the merge gate pending.
  pull_request:
    branches:
      - main

  # Branch push checks are useful feedback, but the PR trigger above is the merge gate.
  push:
    branches:
      - main
      - "feat/**"
      - "fix/**"
      - "chore/**"
      - "test/**"
      - "refactor/**"
      - "docs/**"
    paths:
      - "client/**"
      - "server/**"
      - "docs/**"
      - ".github/workflows/ci.yml"

  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: web-ci-${{ github.workflow }}-${{ github.event.pull_request.number || github.ref }}
  cancel-in-progress: true

jobs:
  client-checks:
    name: Client lint, tests, and build
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    defaults:
      run:
        working-directory: client
    steps:
      - name: Checkout repository
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7

      - name: Set up Node.js
        uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: client/package-lock.json

      - name: Install client dependencies
        run: npm ci

      - name: Run ESLint
        run: npm run lint

      - name: Run frontend unit tests
        run: npm test

      - name: Build production client
        run: npm run build

  server-checks:
    name: Server lint, tests, and syntax check
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    defaults:
      run:
        working-directory: server
    steps:
      - name: Checkout repository
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7

      - name: Set up Node.js
        uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7
        with:
          node-version: 22

      - name: Cache server npm downloads
        uses: actions/cache@55cc8345863c7cc4c66a329aec7e433d2d1c52a9 # v6
        with:
          path: ~/.npm
          key: ${{ runner.os }}-server-npm-${{ hashFiles('server/package-lock.json') }}
          restore-keys: |
            ${{ runner.os }}-server-npm-

      - name: Install server dependencies
        run: npm ci --no-audit --no-fund

      - name: Run ESLint
        run: npm run lint

      - name: Run backend unit tests with coverage
        run: npm run test:coverage

      - name: Check JavaScript syntax
        run: find src tests -type f -name '*.js' -print0 | xargs -0 -r -n1 node --check

      - name: Upload backend coverage report
        if: always()
        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7
        with:
          name: backend-coverage
          path: server/coverage/
          if-no-files-found: warn
          retention-days: 7
 

  ci-required:
    name: CI Required
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    needs:
      - client-checks
      - server-checks
    if: always()
    steps:
      - name: Verify all required jobs
        env:
          CLIENT_RESULT: ${{ needs.client-checks.result }}
          SERVER_RESULT: ${{ needs.server-checks.result }}
        run: |
          echo "Client checks: ${CLIENT_RESULT}"
          echo "Server checks: ${SERVER_RESULT}"

          if [ "${CLIENT_RESULT}" != "success" ] || [ "${SERVER_RESULT}" != "success" ]; then
            echo "Required checks did not all succeed."
            exit 1
          fi

          echo "All required checks succeeded."
```

## 5. Bukti Implementasi Unit Test

Cuplikan berikut merupakan assertion aktual dari file test, bukan pseudocode. Tautan langsung: [frontend test](../client/src/utils/authValidation.test.js), [auth controller test](../server/tests/auth.controller.test.js), [auth validation test](../server/tests/auth.validation.test.js), [inventory controller test](../server/tests/inventory.controller.test.js).

### FE-05 — username dua karakter ditolak
```javascript
test('rejects usernames shorter than three characters', () => {
  assert.match(
    getAuthValidationError({ ...validRegister, username: 'ab' }),
    /Username/i,
  )
})
```

### BE-12 — registrasi valid menyimpan hash bcrypt dan JWT
```javascript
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
```

### BE-16 — JWT valid diverifikasi
```javascript
test("middleware menerima token valid", () => {
  const token = jwt.sign({ sub: "7", role: "user" }, process.env.JWT_SECRET, { issuer: "softdev-api" });
  const req = { headers: { authorization: `Bearer ${token}` } };
  const res = createResponse();
  const next = jest.fn();

  authenticateToken(req, res, next);

  expect(req.auth.sub).toBe("7");
  expect(next).toHaveBeenCalledTimes(1);
});
```

### BE-21 — transaksi rollback saat stok tidak cukup
```javascript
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
```

### JWT expired dan otorisasi HTTP 403
```javascript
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
```

### Threshold coverage Jest
Coverage dihitung untuk controller dan utility logika (`src/controllers/**/*.js`, `src/utils/**/*.js`), bukan seluruh berkas backend. Ambang ini harus dibaca sesuai scope tersebut [3].

```javascript
module.exports = {
  collectCoverageFrom: [
    "src/controllers/**/*.js",
    "src/utils/**/*.js",
  ],
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov", "clover", "json-summary"],
  coverageThreshold: {
    global: {
      statements: 85,
      branches: 80,
      functions: 90,
      lines: 85,
    },
  },
};
```

## 6. Bukti Eksekusi dan Status Quality Gate

### Run #149 — workflow final setelah lockfile committed

Tautan: https://github.com/errin-2413020136/TIF2001-6-ChiLaChiLo/actions/runs/50940042357

| Job | Hasil | Rincian |
|---|---|---|
| Client lint, tests, and build | SUCCESS | ESLint lulus; 14 test lulus, 0 gagal; Vite production build sukses |
| Server lint, tests, and syntax check | SUCCESS | ESLint lulus; `npm ci`; 3 test suites; 60 test lulus, 0 gagal; syntax check lulus |
| CI Required | SUCCESS | Kedua job utama sukses; log menyatakan seluruh required jobs sukses |

Coverage backend pada Run #149:

| Metrik | Capaian | Ambang Jest |
|---|---:|---:|
| Statements | 87.85% | 85% |
| Branches | 84.66% | 80% |
| Functions | 92.59% | 90% |
| Lines | 87.75% | 85% |

Artifact coverage: https://github.com/errin-2413020136/TIF2001-6-ChiLaChiLo/actions/runs/50940042357/artifacts/17497576269

### Status ruleset `main` — masih memerlukan admin

Pemeriksaan ruleset pada 22 Desember 2026 menemukan ruleset `main` ID `23519957` dengan `enforcement = disabled` dan `required_status_checks = []`. Artinya workflow job `CI Required` sudah sukses, tetapi GitHub belum memberlakukannya sebagai mandatory status check. Pemilik/admin repository harus mengaktifkan ruleset, menambahkan `CI Required` ke daftar required checks, lalu menjalankan PR percobaan yang sengaja gagal dan menunjukkan merge terblokir [7].

Koneksi GitHub yang tersedia saat penyusunan dokumen ini hanya menyediakan pembacaan ruleset, tidak menampilkan fungsi perubahan enforcement. Saya tidak menyatakan aktivasi selesai dan tidak mengklaim telah membuktikan tombol merge terkunci.

### Screenshot dan batas bukti

Log CI asli tersedia pada tautan Run #149 beserta ringkasan job dan artifact. Namun tangkapan layar PowerShell dari komputer lokal mahasiswa tidak tersedia untuk saya ambil, dan screenshot UI Ruleset/merge-blocking belum ada karena ruleset belum aktif. Bukti ini harus ditambahkan dari komputer mahasiswa dan akun pemilik/admin repository sendiri; tidak ada screenshot buatan yang diklaim sebagai bukti autentik.

### Perintah lokal — Windows PowerShell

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

## 7. Analisis Keterbatasan yang Masih Terbuka

1. Unit test backend memakai mock database; PostgreSQL integration, schema constraint, SQL runtime, dan transaksi konkuren belum dibuktikan dengan database nyata.
2. Coverage threshold hanya diterapkan pada controller dan utility logika. Route wiring, konfigurasi database dan entry point tidak masuk penghitungan ini.
3. Ruleset `main` masih disabled; mandatory status check dan bukti merge-blocking perlu aktivasi serta verifikasi manual oleh admin.
4. Screenshot lokal PowerShell dan screenshot UI GitHub Checks/Ruleset perlu ditambahkan mahasiswa/pemilik repository.
5. T42 ini adalah dokumen pendamping koreksi audit internal, bukan hasil model Gemini. Untuk keluaran resmi sesuai instruksi dosen, upload PDF T41 revisi ke Gemini Model Hydrogen dan jalankan prompt T42 dari PENUGASAN.pdf.

## 8. Daftar Pustaka

Sitasi [1]–[7] pada teks mengacu ke sumber berikut. Tanggal akses seluruh sumber: 22 Desember 2026.

[1] GitHub, “Workflow syntax for GitHub Actions,” dokumentasi resmi. https://docs.github.com/actions/writing-workflows/workflow-syntax-for-github-actions (diakses 22 Desember 2026).

[2] GitHub, “Caching dependencies to speed up workflows,” dokumentasi resmi. https://docs.github.com/actions/using-workflows/caching-dependencies-to-speed-up-workflows (diakses 22 Desember 2026).

[3] Jest, “Getting Started” dan “Configuration — coverageThreshold.” https://jestjs.io/docs/getting-started dan https://jestjs.io/docs/configuration#coveragethreshold-object (diakses 22 Desember 2026).

[4] OpenJS Foundation, “Node.js Test Runner.” https://nodejs.org/api/test.html (diakses 22 Desember 2026).

[5] ESLint, “Configure Rules.” https://eslint.org/docs/latest/use/configure/rules (diakses 22 Desember 2026).

[6] Vite, “Building for Production.” https://vite.dev/guide/build (diakses 22 Desember 2026).

[7] GitHub, “Managing rulesets for a repository” dan “About protected branches.” https://docs.github.com/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets dan https://docs.github.com/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches (diakses 22 Desember 2026).