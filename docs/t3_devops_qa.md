# T3 DevOps & QA - Catatan Implementasi

Dokumen ini mengonsolidasikan bukti Tugas 3 (T3) untuk peran Mhs 3 - DevOps & QA Specialist, Kelompok 6 - ChiLa-Chillo.

## Identitas
- Mahasiswa: Errin Shafa' Otsama (2413020136)
- Peran: Mhs 3 - DevOps & QA Specialist
- Platform: Web React, backend Node.js/Express
- Repository: https://github.com/errin-2413020136/TIF2001-6-ChiLaChiLo
- Branch T3: `chore/devops-lint-setup`
- Issue: #56

## Komponen DevOps yang sudah tersedia di main
- `client/eslint.config.js`: konfigurasi lint frontend React.
- `server/eslint.config.cjs`: konfigurasi lint server Node.js dan test.
- `client/package.json`: script `lint`, `test`, dan `build`.
- `server/package.json`: script `lint`, `test`, dan `test:coverage`.
- `.github/workflows/ci.yml`: job client checks, server checks, dan gate `CI Required`.
- `docs/test_matrix.md`: skenario test autentikasi dan status verifikasi.
- `docs/ci_architecture.md`: penjelasan alur CI dan batasan test.

> Catatan riwayat: konfigurasi teknis tersebut sudah digabungkan lebih awal melalui PR #32 (branch `chore/devops-ci-pipeline`) dan PR #37 (branch `chore/devops-meeting-8-testing`). Branch T3 ini mengonsolidasikan bukti dan dokumentasi; tidak mengklaim bahwa seluruh konfigurasi dibuat ulang pada commit ini.

## Perintah verifikasi

Frontend:
```bash
cd client
npm ci
npm run lint
npm test
npm run build
```

Backend:
```bash
cd server
npm install
npm run lint
npm run test:coverage
```

## Bukti eksekusi CI
- Run #58 (4 November 2026) sukses: 12 test frontend dan 16 test backend lulus; coverage backend snapshot tersebut 66.25% statements, 69.44% branches, 66.66% functions, 66.25% lines.
- Run #107 (16 Desember 2026), #108 (17 Desember 2026), #109 dan #111 (18 Desember 2026, push), serta #112 (18 Desember 2026, PR #57) gagal di server ESLint: 13 pelanggaran aturan `curly` di `server/src/controllers/inventory.controller.js` dan `server/tests/inventory.controller.test.js`. Pada Run #112, job client berhasil sedangkan server lint dan CI Required gagal.
- Error tersebut adalah temuan kualitas kode backend dan harus diperbaiki oleh pemilik backend. Aturan lint tidak diturunkan untuk membuat pipeline tampak sukses.

## Peer review
Dua inline comments telah dikirim pada PR #47:
1. `client/src/services/inventoryApi.js:4` - risiko token autentikasi di `localStorage` terhadap XSS.
2. `client/src/services/inventoryApi.js:2` - fallback localhost jika `VITE_API_BASE_URL` tidak disetel untuk deployment.

Status review `COMMENTED`; belum ada approval. Menunggu respons pemilik PR sebelum keputusan akhir.

## Riwayat PR
- PR #32: workflow lint/syntax check, dokumentasi CI, secrets reference, dan test matrix; merged.
- PR #37: automated tests, coverage artifact, CI Required, branch-protection guide, dan test matrix; merged.

## Referensi
- ESLint configuration files: https://eslint.org/docs/latest/use/configure/configuration-files
- Node.js v22 test runner: https://nodejs.org/download/release/latest-jod/docs/api/test.html
- GitHub pull request review: https://docs.github.com/en/pull-requests/get-started/reviewing-pull-requests-quickstart
- OWASP Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
