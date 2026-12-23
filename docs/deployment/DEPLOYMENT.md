# Rencana deployment shared hosting

**Direncanakan.** Cron setiap menit tersedia menurut pemilik. Verifikasi PHP CLI dan web, ekstensi, versi MySQL, akses keluar HTTPS/SMTP, kuota, batas waktu proses dan kemampuan mengarahkan domain ke direktori public. Pastikan [batasan MySQL](../database/DATABASE-RULES.md) lulus sebelum deployment.

## Rilis mendatang

1. Uji staging. Bangun aset dengan `npm ci` dan `npm run build`. Siapkan dependensi PHP produksi dengan `composer install --no-dev --optimize-autoloader` pada lingkungan yang kompatibel. Jangan unggah file penanda Vite dev.
2. Cadangkan database, Storage, konfigurasi dan kunci secara terenkripsi. Catat versi rilis sebelumnya. Uji pemulihan di lokasi terisolasi.
3. Tempatkan aplikasi di luar root publik. Arahkan document root ke public, atur izin tulis storage dan bootstrap/cache, isi [environment](ENVIRONMENT.md) dan aktifkan HTTPS. Pastikan hanya gambar publik yang terhubung ke web.
4. Setelah otorisasi rilis, hentikan sementara pekerjaan terjadwal dan penulisan selama migrasi yang tidak kompatibel. Tinjau migrasi, jalankan `php artisan migrate --force` pada target terverifikasi, aktifkan rilis dan segarkan cache. Hidupkan kembali cron.
5. Cek kesehatan aplikasi, katalog, login staf, pembatasan berkas privat, antrean, waktu pengingat dan log. Gunakan penerima uji yang diizinkan saat memeriksa integrasi.

## Cron dan antrean

Setelah migrasi, aktifkan `STUDY_DELIVERY_ENABLED=true`. Di lokal, jalankan ulang `composer run dev` untuk menyertakan scheduler. Jika memakai server terpisah, jalankan `php artisan schedule:work` satu kali sebagai proses pendamping. Scheduler memproses antrean `study` setiap menit. Checkout lokal baru dengan rekening contoh mengirim pesan nyata. Gunakan hanya alamat dan nomor uji yang diizinkan. Pesanan lama serta data seeder tetap diblokir.

Gunakan satu entri cron setiap menit yang menjalankan `php artisan schedule:run` dari direktori aplikasi dengan path PHP CLI hosting. Rancang scheduler untuk memilih pesan jatuh tempo lalu memproses antrean melalui `php artisan queue:work --stop-when-empty --max-time=45` dengan pencegahan overlap. Sesuaikan durasi job, timeout provider dan retry_after agar job tidak diambil dua worker. Jangan mengasumsikan proses permanen tersedia.

Untuk rilis Cek Pesanan, aktifkan scheduler, SMTP, Fonnte, dan `STUDY_DELIVERY_ENABLED=true` agar keputusan jadwal diproses di email dan WhatsApp. Pengiriman terbatas pada pesanan dengan `delivery_enabled=true`. Pesanan lama dan pesanan dari seeder tetap diblokir.

Pantau waktu cron terakhir, usia pesan tertua, job gagal, processing yang macet, kapasitas disk dan penolakan provider. Jadwal delapan jam adalah waktu target. Pengiriman aktual bergantung pada cron, antrean dan provider.

## Pemulihan

Jika rilis gagal, hentikan penulisan dan worker. Kembalikan kode yang kompatibel dengan skema. Bila skema tidak kompatibel, uji pemulihan cadangan lebih dahulu dan rekonsiliasi transaksi sejak backup sebelum penggantian yang disetujui. Periksa status transfer, undangan dan pesan yang mungkin sudah terkirim sebelum melanjutkan antrean. Jangan melakukan refund atau pengiriman ulang massal otomatis.
