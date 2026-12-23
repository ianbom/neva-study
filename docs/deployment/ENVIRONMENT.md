# Konfigurasi lingkungan

Salin [.env.example](../../.env.example) hanya jika belum ada konfigurasi lokal. Isi nilai melalui saluran rahasia hosting. Jangan memasukkan nilai produksi ke repository, browser, laporan kesalahan atau log cron.

| Kelompok | Variabel | Tujuan |
|---|---|---|
| Aplikasi | APP_NAME, APP_ENV, APP_KEY, APP_URL, APP_DEBUG, APP_LOCALE | Nama, lingkungan, kunci stabil, URL HTTPS, debug mati di produksi, bahasa Indonesia |
| MySQL | DB_CONNECTION, DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD | Target MySQL, kredensial terbatas. Lokal masih SQLite. |
| Sesi | SESSION_DRIVER, SESSION_LIFETIME, SESSION_ENCRYPT, SESSION_SECURE_COOKIE | Sesi server dan perlindungan cookie HTTPS |
| Penyimpanan | FILESYSTEM_DISK | Disk bawaan. Pilih disk privat eksplisit untuk bukti dan disk publik khusus gambar katalog. |
| Antrean | QUEUE_CONNECTION, CACHE_STORE | Antrean basis data serta cache dengan lock bersama untuk cron |
| Email | MAIL_MAILER, MAIL_SCHEME, MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD, MAIL_FROM_ADDRESS, MAIL_FROM_NAME | SMTP terenkripsi dan akun pengirim yang diizinkan penyedia |
| Fonnte | FONNTE_TOKEN | Token perangkat WhatsApp untuk pengiriman dari server |
| Notifikasi | STUDY_DELIVERY_ENABLED | Aktifkan dengan true setelah migrasi dan konfigurasi SMTP serta Fonnte. Nilai bawaan false. |

Verifikasi konfigurasi dengan pemeriksaan tersanitasi. Jaga APP_KEY dan cadangan kunci tetap terpisah dari dump. Kehilangannya berisiko membuat kode akses dan pesan terenkripsi tidak terbaca.
