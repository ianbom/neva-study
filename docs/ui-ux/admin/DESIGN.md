# Dashboard admin

Terapkan [kapitalisasi teks](../DESIGN-SYSTEM.md#kapitalisasi-teks) pada seluruh dashboard dan pengaturan staf, termasuk tabel, menu dan dialog.

## Template yang diterapkan

Ringkasan admin menggunakan `/dashboard`. Sidebar membuka URL langsung per menu, seperti `/mata-pelajaran`. Formulir katalog memiliki path `/tambah` dan `/{id}/edit`, sedangkan detail transaksi dan notifikasi memakai ID di path. Simpan filter dan paginasi pada query string. Gunakan rute bernama Wayfinder untuk navigasi dan aksi.

[OrbynAdmin Overview](https://orbynadmin.vercel.app/dashboard) menjadi acuan visual khusus admin. Dashboard dan pengaturan staf memakai `AppLayout`. Halaman publik, autentikasi, dan desain pelajar tetap terpisah. Penerapan template ini tidak mengubah izin akses Laravel.

- Gunakan Geist, sidebar mengambang 256 px, header melekat 64 px, jarak antarkartu 16 px dan antarbagian 24 px. Kartu ringkasan tampil dalam satu, dua, lalu empat kolom pada breakpoint awal, sm, dan lg. Sidebar menjadi drawer di bawah md.
- Sidebar dan pencarian memakai menu Neva Study. Profil menggunakan akun yang sedang login. Pengaturan dan logout tetap terhubung ke Laravel. Angka, grafik Recharts dan teks berbahasa Inggris di halaman utama tetap berupa contoh OrbynAdmin.
- Aset lokal mencakup ikon Tabler dan Lucide, avatar Avataaars serta Shapes dari DiceBear. Lisensi disertakan pada berkas aset.
- Preferensi tampilan admin disimpan pada `orbyn:admin-theme`. Uji mode terang dan gelap, menu ringkas, Ctrl/Cmd+K, pengaturan tema, serta tombol Reset. Bandingkan halaman penuh di Chrome pada 1920, 1440, 1280, 768, 390 dan 360 px setelah font, gambar dan grafik siap. Pada 768 px, kecilkan kolom pencarian agar kontrol tetap dalam layar.

## Halaman Neva Study

- Kolom **Bukti Pembayaran** dan detail pesanan lunas membuka PDF di tab baru melalui **Lihat PDF**. Kedua antrean verifikasi memakai kolom **Status Pembayaran**.

- Master Data mengikuti [Inventory](https://orbynadmin.vercel.app/inventory). Tambah dan edit mata pelajaran, mentor atau rekening lewat modal.
- Manajemen Kursus dan Daftar Produk mengikuti [Products](https://orbynadmin.vercel.app/products). [Formulir dua kolom](https://orbynadmin.vercel.app/products/new) menampilkan tarif dan pertemuan untuk paket, atau format dan tautan Drive untuk produk digital. Jadwal bisa dibuka lewat tabel atau kalender dalam WIB.
- Transaksi, Akses Google Drive dan Notifikasi mengikuti [Orders](https://orbynadmin.vercel.app/orders). [Detail pesanan](https://orbynadmin.vercel.app/orders/ORD-7100) menampilkan rincian harga, bukti transfer, pemesan dan riwayat.
- Sidebar memiliki dua grup, **Transaksi Kelas** dan **Transaksi Produk Digital**. Setiap grup memiliki halaman Pesanan, Verifikasi dan Refund sendiri. Jumlah pada sidebar hanya menghitung verifikasi dan refund yang masih menunggu dalam grup tersebut. Statistik, pencarian, filter, paginasi dan detail mengikuti jenis pesanan.
- Tampilkan jumlah peserta untuk kelas. Untuk produk digital, tampilkan status undangan Drive di daftar pesanan dan email penerima di antrean verifikasi dan refund. Tombol Lihat Semua di ringkasan dashboard tetap mencakup kedua jenis pesanan.
- Daftar Pelajar mengikuti [Customers](https://orbynadmin.vercel.app/customers). Riwayat menggabungkan pesanan kursus dan digital berdasarkan email tanpa membuat akun pelajar.

Navigasi memakai parameter `page`, `action` dan `id` pada `/dashboard`. Data contoh tersimpan di `sessionStorage` per akun dan tab. Kata sandi dan isi berkas tidak disimpan. Pratinjau unggahan hilang saat halaman dimuat ulang. Verifikasi, refund, undangan dan pengiriman pesan hanya simulasi lokal.

### Pemeriksaan cepat

Setelah animasi selesai, jalankan di konsol browser pada dashboard desktop. Ulangi setelah mengganti tema dan ukuran layar.

```js
console.assert(
    document.querySelectorAll('main .recharts-area-curve').length === 2,
);
console.assert(document.querySelectorAll('main .recharts-sector').length === 5);
console.assert(document.querySelectorAll('main tbody tr').length === 6);
console.assert(document.documentElement.scrollWidth <= window.innerWidth);
```

## Target saat data bisnis tersedia

**Direncanakan** · Hanya untuk admin aktif. Prioritaskan pekerjaan yang menunggu keputusan, lalu navigasi pengelolaan.

| Halaman                   | Informasi dan tindakan                                                                                            |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Dashboard                 | Hitungan pending, refund, perubahan, undangan dan pesan gagal. Buka daftar sesuai filter.                         |
| Mentor dan mata pelajaran | Nama, kontak mentor, foto, status. Cegah penugasan baru kepada mentor nonaktif.                                   |
| Paket dan pertemuan       | Tarif, peserta dasar, tambahan, urutan, jam, mentor dan catatan lokasi. Tampilkan konflik sebelum simpan.         |
| Rekening                  | Bank, nomor, pemilik, status aktif. Nonaktifkan rekening yang sudah digunakan dan buat pengganti.                 |
| Produk digital            | Video atau PDF, harga, sampul, tautan privat dan status.                                                          |
| Verifikasi pesanan        | Nomor pesanan, bukti privat, jumlah peserta, rekening dan nominal berdampingan. Periksa mutasi sebelum keputusan. |
| Refund                    | Fokus pada transfer terpisah yang sah. Isi nominal penuh, alasan, waktu dan bukti balik.                          |
| Perubahan jadwal          | Bandingkan waktu dan mentor lama dengan usulan. Berikan alasan penolakan atau catat perubahan langsung.           |
| Undangan Drive            | Cocokkan email pembeli dengan produk. Catat sesudah akses diberikan.                                              |
| Notifikasi                | Saring kanal dan status. Tampilkan waktu, percobaan, serta kegagalan yang aman. Ulangi hanya yang gagal.          |

Jika status telah berubah saat halaman terbuka, muat ulang detail dan minta admin memeriksa keputusan terkini. Jangan langsung mengulangi tindakan finansial.
