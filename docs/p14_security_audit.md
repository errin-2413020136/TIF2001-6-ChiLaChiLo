# Audit Keamanan Repository — Pertemuan 14 (DevOps)

## Tujuan

Dokumen ini menjadi catatan pelaksanaan tugas Mhs 3 (DevOps & QA Specialist) sesuai handout P14: otomasi keamanan dependensi, peninjauan patch, pemeriksaan kredensial, regression testing, dan kesiapan rilis.

## 1. Konfigurasi Dependabot

Konfigurasi berada di `.github/dependabot.yml` dan mencakup:

- npm pada `client/` untuk dependensi frontend.
- npm pada `server/` untuk dependensi backend.
- GitHub Actions pada `/` untuk pembaruan versi action workflow.

Dependabot dijadwalkan mingguan pada hari Senin (zona waktu Asia/Jakarta). Pembaruan mayor/minor/patch tetap harus diperiksa melalui Pull Request dan CI; konfigurasi ini tidak mengaktifkan auto-merge.

## 2. Pengaturan keamanan yang harus diverifikasi di GitHub

Buka **Settings → Security → Code security and analysis** (nama menu dapat berbeda pada tampilan GitHub), lalu periksa:

| Fitur | Target |
|---|---|
| Dependency graph | Enabled |
| Dependabot alerts | Enabled |
| Dependabot security updates | Enabled |
| Secret scanning | Enabled |

**Status:** Belum dapat diverifikasi melalui perubahan file/PR. Pemilik repository perlu memeriksa dan mengaktifkannya pada Settings, kemudian melampirkan bukti status Enabled pada Issue #53.

## 3. Prosedur review PR Dependabot

Untuk setiap PR Dependabot:

1. Periksa package dan versi asal/tujuan.
2. Baca release notes dan security advisory yang disertakan.
3. Periksa apakah pembaruan mayor mengubah API atau perilaku package.
4. Pastikan workflow CI menjalankan lint, unit test, dan build.
5. Jalankan regression test tambahan jika perubahan menyentuh alur penting.
6. Minta peer review; jangan merge jika check gagal atau kompatibilitas belum jelas.

Contoh perintah audit lokal:

```bash
# Frontend
cd client
npm ci
npm audit
npm test
npm run lint
npm run build

# Backend
cd ../server
npm install
npm audit
npm test
npm run lint
```

Jalankan perintah dari direktori masing-masing. Jangan gunakan `npm audit fix --force` tanpa analisis dan pengujian karena dapat memperkenalkan breaking changes.

## 4. Audit kredensial dan riwayat Git

- Pastikan file `.env` asli, token, API key, password, dan signing key tidak berada di repository.
- Pertahankan hanya file `.env.example` dengan placeholder.
- Jika secret pernah terunggah, segera rotasi nilainya; menghapusnya dari commit terbaru saja tidak cukup.
- Periksa tab Security dan hasil Secret Scanning setelah fitur diaktifkan.

## 5. Regression testing dan Sentry

Catat hasil pengujian aktual setelah pembaruan dependensi:

| Area | Bukti yang harus dilampirkan | Status |
|---|---|---|
| Frontend | lint, unit test, production build | PR #54: job frontend berhasil pada run yang diperiksa |
| Backend | lint, Jest test/coverage, syntax check | PR #54: gagal pada ESLint; 13 error aturan `curly` di `inventory.controller.js` (12) dan `inventory.controller.test.js` (1). Test/coverage dan syntax check belum berjalan karena job berhenti di lint. |
| Sentry | daftar issue/error dan status resolve | Belum diverifikasi; perlu akses dashboard Sentry |
| Dependabot | daftar alert Critical/High | Belum diverifikasi; perlu akses tab Security |

Jangan mengisi status lulus atau menyatakan 0 Critical/High sebelum hasil dashboard dan CI benar-benar diperiksa.

## 6. Batasan dan tindak lanjut

- Workflow CI yang ada menjalankan lint, unit test, build frontend, test coverage backend, dan syntax check. Pada PR #54, frontend lulus tetapi backend gagal di ESLint karena 13 pelanggaran aturan `curly` pada kode inventaris. Kegagalan yang sama juga terlihat pada PR Dependabot #51 dan #52. Perbaiki lint backend pada PR/branch pemilik kode, lalu jalankan ulang CI sebelum merge.
- Pemeriksaan status Security, Secret Scanning, dan Sentry membutuhkan akses ke dashboard masing-masing.
- Issue #53 digunakan untuk mengumpulkan bukti dan menutup pekerjaan P14 setelah semua kriteria terverifikasi.
