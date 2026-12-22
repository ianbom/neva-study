# Neva Study

Manajemen kursus privat tatap muka dan penjualan video atau PDF. Admin memverifikasi transfer, mengatur pertemuan dan mengundang pembeli digital melalui Google Drive. Mentor melihat agenda sendiri. Pelajar memesan tanpa akun.

**Tahap saat ini** — Starter Laravel dengan autentikasi, pengaturan akun dan dashboard dasar. Fitur domain masih berupa [kebutuhan produk](prd.md) dan [rancangan data](database/neva-study.dbml). [Indeks dokumentasi](docs/README.md) memetakan tugas ke acuan teknis.

## Lingkungan lokal

Gunakan PHP 8.5, Composer, Node.js 22 atau lebih baru untuk BMAD dengan versi yang kompatibel dengan lockfile, npm, Git dan uv. Lingkungan inisialisasi memakai Node.js 24. Laravel 13 melayani Inertia 3, React 19, TypeScript, Tailwind CSS 4 dan shadcn/ui. SQLite dipakai lokal saat discovery. Target rilis memakai MySQL dan Laravel Storage.

Untuk **clone baru dan database lokal kosong** jalankan dari root proyek.

```sh
composer install
php -r "file_exists('.env') || copy('.env.example', '.env');"
```

Periksa environment dan tujuan database. Untuk SQLite lokal, sediakan file kosong `database/database.sqlite` jika belum ada. Hanya buat kunci saat APP_KEY masih kosong. Jangan mengganti kunci data lama.

```sh
php artisan key:generate
php artisan migrate
npm ci
composer run dev
```

Migrasi tersedia untuk struktur starter. Jangan menganggap DBML sudah diterapkan. Periksa [peta direktori](docs/architecture/PROJECT-STRUCTURE.md), [tes](docs/engineering/TESTING-RULES.md) dan [deployment](docs/deployment/DEPLOYMENT.md) sebelum mengembangkan fitur.

| Perintah | Manfaat |
|---|---|
| `php artisan test --compact` | Tes pada lingkungan uji terisolasi |
| `composer types:check` | Analisis PHP |
| `npm run check` dan `npm run types:check` | Pemeriksaan frontend dan TypeScript |
| `npm run build` | Aset produksi |

## BMAD untuk Codex

Gunakan Bahasa Indonesia dalam percakapan dan dokumen BMAD proyek ini. Modul Core Tools dan Method dipatok pada tag v7.1.0. Installer tanpa tag modul dapat menarik versi lain. Pada clone yang belum memiliki skill lokal, pulihkan dengan perintah berikut.

```sh
npx bmad-method@7.1.0 install --modules "core-tools#v7.1.0,method#v7.1.0" --tools codex --yes --no-telemetry --copy
npx bmad-method@7.1.0 status
```

Buka sesi Codex baru setelah instalasi. Jalankan `$bmad` untuk memeriksa workflow dan setup. Pertahankan Neva Study, satu repo, acuan desain kosong, dan keluaran `_bmad-output/`. Ikuti [Init.MD](Init.MD) bagian 8 untuk menyusun ulang konteks lokal dengan `$bmad-project-context` bila diperlukan. Git mengabaikan `.agents/` dan `AGENTS.md` sesuai kebijakan proyek. Pertahankan instruksi Laravel Boost saat memperbarui konteks.

Gunakan `$bmad-review` untuk meninjau dokumen. Mulai `$bmad-build` hanya saat fitur telah dipilih untuk implementasi. [Kontribusi](CONTRIBUTING.md) · [Keamanan](SECURITY.md) · [Riwayat](CHANGELOG.md)
