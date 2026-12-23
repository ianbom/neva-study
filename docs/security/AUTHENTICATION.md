# Autentikasi

**Aktual.** Fortify mengaktifkan registrasi, reset kata sandi, verifikasi email, autentikasi dua faktor dan passkey. Periksa [fitur](../../config/fortify.php) dan [pengaturan akun](../../routes/settings.php).

**Target NS-01.** Tutup registrasi publik di server dan antarmuka. Sediakan satu admin melalui prosedur privat sebelum membuka layanan. Admin membuat akun mentor. Pertahankan hashing kata sandi, pembatasan login dan proteksi reset. Cegah penghapusan admin terakhir melalui pengaturan bawaan. Tolak sesi akun nonaktif pada request berikutnya.

**Aktual NS-07.** Terima nomor pesanan kelas dan WhatsApp melalui POST dengan CSRF. Batasi lima percobaan per menit dan gunakan pesan generik ketika pasangan gagal. Regenerasi ID sesi ketika pasangan cocok, lalu simpan satu ID pesanan di sesi server. Akses berakhir setelah 30 menit tanpa aktivitas Cek Pesanan atau saat memilih Cek Pesanan Lain. Jaga kredensial di luar URL, props, data formulir yang disimpan dan riwayat.

Gunakan HTTPS, cookie Secure, HttpOnly dan SameSite yang sesuai. Invalidasi sesi dan regenerasi token CSRF saat keluar.
