# Peta proyek

| Lokasi | Kegunaan |
|---|---|
| `bootstrap/app.php`, `bootstrap/providers.php` | Registrasi routing, middleware, exception dan provider |
| `routes/web.php`, `routes/settings.php` | Halaman Inertia dan pengaturan akun |
| `app/Actions/Fortify`, `config/fortify.php` | Registrasi serta autentikasi bawaan |
| `app/Http`, `app/Models` | Controller, validasi request dan model |
| `resources/js/pages`, `resources/js/components/ui` | Halaman React dan komponen shadcn/ui |
| `resources/css/app.css`, `components.json` | Token tema dan konfigurasi komponen |
| `database/migrations`, `database/factories`, `tests` | Skema aktual, data uji, Pest |
| `database/neva-study.dbml` | Rancangan target, belum menjadi migrasi |
| `_bmad`, `_bmad-output` | Konfigurasi dan artefak kerja BMAD |

Untuk pekerjaan mendatang, daftarkan jadwal pada `routes/console.php` dan jalankan pengiriman melalui job. Biarkan Wayfinder menghasilkan fungsi rute dari definisi Laravel.
