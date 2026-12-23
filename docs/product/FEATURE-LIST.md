# Daftar fitur

[PRD dan kriteria penerimaan](../../prd.md) · [Izin](USER-ROLES.md)

| ID | Fitur | Status |
|---|---|---|
| NS-01 | Akses | Direncanakan |
| NS-02 | Katalog | Parsial. Daftar paket belajar dan pencarian nama paket atau mata kuliah tersedia di `/courses`. |
| NS-03 | Kelompok | Pemesanan kelas tanpa login dan perhitungan tarif diuji di [CheckoutTest](../../tests/Feature/CheckoutTest.php). |
| NS-04 | Rekening | Pemilihan rekening aktif dan pemeriksaan rekening lama diuji di [CheckoutTest](../../tests/Feature/CheckoutTest.php). |
| NS-05 | Verifikasi | Direncanakan |
| NS-06 | Refund | Direncanakan |
| NS-07 | Kode akses | Direncanakan |
| NS-08 | Pertemuan | Direncanakan |
| NS-09 | Penjadwalan | Direncanakan |
| NS-10 | Pengingat | Direncanakan |
| NS-11 | Pengiriman | Direncanakan |
| NS-12 | Produk digital | Pelajar membeli PDF atau video tanpa akun, mengunggah bukti transfer dan menerima undangan Drive dari admin setelah verifikasi. |
| NS-13 | Berkas | Direncanakan |

**Diimplementasikan** berlaku untuk fondasi autentikasi dan pengaturan profil bawaan di `config/fortify.php` dan `routes/settings.php`. Registrasi publik masih aktif. Belum ada bukti pemisahan peran bisnis.

**Terverifikasi** memerlukan hasil tes yang dapat ditelusuri. Pemeriksaan rancangan DBML tidak membuktikan fitur berjalan.

**Menunggu keputusan** mencakup versi MySQL hosting, ukuran dan retensi berkas, kanal pelaporan privat, identitas visual dan target metrik. WIB untuk tampilan masih asumsi.
