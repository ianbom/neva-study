# Backend Laravel

- Periksa versi paket Composer dan dokumentasi Laravel Boost sebelum memakai API. Ikuti `AGENTS.md` lokal bila tersedia. Gunakan controller ringan, Form Request untuk validasi dan policy untuk izin sumber daya.
- Baca harga, status, rekening aktif dan pemilik sesi dari server. Gunakan transaksi sesuai [aturan data](../database/DATABASE-RULES.md). Nomor rekening dan WhatsApp berupa teks.
- Gunakan relasi Eloquent dengan eager loading sesuai halaman. Batasi kolom dan paginasi pada daftar pesanan dan notifikasi. Periksa jumlah query sebelum menambah indeks.
- Kembalikan props Inertia minimum. Jalankan panggilan provider di luar transaksi. Jangan mengirim rahasia ke props, termasuk melalui serialisasi relasi.
- Bangun abstraksi sesudah muncul kebutuhan nyata. Utamakan fasilitas framework untuk antrean, penyimpanan, autentikasi dan email.
