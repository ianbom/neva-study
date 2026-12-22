# Autentikasi

**Aktual.** Fortify mengaktifkan registrasi, reset kata sandi, verifikasi email, autentikasi dua faktor dan passkey. Periksa [fitur](../../config/fortify.php) dan [pengaturan akun](../../routes/settings.php).

**Target NS-01.** Tutup registrasi publik di server dan antarmuka. Sediakan satu admin melalui prosedur privat sebelum membuka layanan. Admin membuat akun mentor. Pertahankan hashing kata sandi, pembatasan login dan proteksi reset. Cegah penghapusan admin terakhir melalui pengaturan bawaan. Tolak sesi akun nonaktif pada request berikutnya.

**Target NS-07.** Setelah pesanan kursus lunas, buat kode acak kuat. Gunakan hash untuk verifikasi serta salinan terenkripsi untuk pengiriman ulang. Terima kode lewat formulir POST, batasi percobaan dan kembalikan kegagalan generik. Setelah validasi, regenerasi sesi dan ikat akses hanya ke pesanan tersebut. Nomor pesanan hanya untuk referensi. Jangan memberi pelajar sesi staf.

Gunakan HTTPS, cookie Secure, HttpOnly dan SameSite yang sesuai. Invalidasi sesi dan regenerasi token CSRF saat keluar.
