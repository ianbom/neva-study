# Neva Study · Kebutuhan rilis pertama

**Direncanakan.** Satu pemesan mengurus satu kelompok melalui situs, dari memilih paket hingga mengubah jadwal. Admin memeriksa mutasi dan mengatur pertemuan. Mentor melihat agenda pribadinya. Pembeli materi digital menerima undangan Drive setelah verifikasi.

MVP tidak mencakup akun pelajar, daftar anggota kelompok, kelas daring, keranjang gabungan, payment gateway, refund otomatis, serta pemberian akses Drive otomatis.

Antarmuka harus dapat digunakan dengan keyboard dan layar ponsel. Batasi data pribadi, lindungi unggahan, dan pertahankan keputusan pembayaran saat layanan pesan gagal. Ikuti [pedoman antarmuka](docs/ui-ux/DESIGN-SYSTEM.md) serta [kendali keamanan](docs/security/SECURITY-RULES.md).

## Tujuan dan ukuran

Kurangi koordinasi manual tentang harga, status pembayaran, dan jadwal sambil mempertahankan pemeriksaan transfer oleh admin. Pantau waktu dari bukti masuk ke keputusan, waktu persetujuan hingga undangan, jumlah refund terbuka dan rasio pengingat berhasil per kanal. Target bisnis menunggu keputusan.

## Kebutuhan wajib

Semua ID di bawah berprioritas wajib untuk MVP. [Status per fitur](docs/product/FEATURE-LIST.md) mengikuti bukti implementasi. [Aturan bisnis](docs/product/BUSINESS-RULES.md) menjelaskan rincian keputusan.

| Area | ID | Cerita pengguna | Kriteria penerimaan |
|---|---|---|---|
| Fondasi | NS-01 | Sebagai admin, saya mengelola akun mentor dan menjaga akses staf. | Registrasi publik tertutup. Admin kedua ditolak. Akun nonaktif tidak dapat masuk. |
| Fondasi | NS-02 | Sebagai pemesan, saya membandingkan paket tatap muka dan materi digital. | Katalog hanya menawarkan item aktif. Detail paket memuat mata pelajaran, harga dan semua waktu pertemuan. |
| Transaksi | NS-03 | Sebagai perwakilan, saya memesan untuk satu kelompok tanpa akun. | Hanya kontak pemesan dan jumlah peserta dicatat. Contoh Statistika menghasilkan Rp900.000 untuk 9 orang dan Rp1.000.000 untuk 10. Nol ditolak. |
| Fondasi | NS-04 | Sebagai admin, saya mengatur beberapa rekening tujuan. | Pembeli memilih satu rekening aktif. Penonaktifan tidak mengubah riwayat. Tanpa rekening aktif, instruksi transfer dinonaktifkan. |
| Transaksi | NS-05 | Sebagai admin, saya mencocokkan bukti dengan mutasi bank. | Dua persetujuan untuk satu paket menghasilkan satu pemenang. Bukti palsu ditolak dengan alasan. Unggahan duplikat tidak menghasilkan refund. |
| Transaksi | NS-06 | Sebagai admin, saya menyelesaikan pengembalian dana transfer kedua. | Transfer terpisah yang sah masuk refund_pending. Bukti balik dan nominal penuh wajib sebelum refunded. Refund kedua ditolak. |
| Jadwal | NS-07 | Sebagai pemesan, saya membuka status kelas tanpa login. | Nomor pesanan dan WhatsApp yang cocok membuka satu pesanan kelas. Pesanan lunas menampilkan jadwal. Akses berakhir setelah 30 menit tanpa aktivitas. |
| Jadwal | NS-08 | Sebagai mentor, saya melihat agenda pribadi. | Hanya sesi paket lunas yang ditugaskan kepada saya tampil. Akses langsung ke sesi mentor lain dan tindakan perubahan ditolak. |
| Jadwal | NS-09 | Sebagai pemesan, saya mengusulkan waktu baru per sesi. | Penolakan mempertahankan jadwal. Persetujuan atau perubahan langsung admin memperbarui satu sesi dan riwayat. Bentrok ditolak. |
| Jadwal | NS-10 | Sebagai pemesan, saya menerima pengingat WhatsApp sebelum belajar. | Sesi pukul 07.00 WIB dijadwalkan untuk pengingat pukul 23.00 hari sebelumnya. Sesi kurang dari delapan jam lagi diproses segera. Jadwal lama dibatalkan. |
| Jadwal | NS-11 | Sebagai admin, saya memantau dan mengulang pengiriman gagal. | Riwayat menampilkan kanal, status dan kegagalan. Pengulangan pesan gagal tidak menggandakan pesan sukses. |
| Transaksi | NS-12 | Sebagai pembeli, saya memperoleh akses Drive untuk email saya. | Produk bisa dibeli berkali-kali. Pesanan lunas tanpa undangan muncul pada daftar kerja admin. Alamat dan waktu undangan dicatat sekali. |
| Fondasi | NS-13 | Sebagai admin, saya memeriksa bukti secara privat. | Metadata terpusat. Unggahan dengan isi tidak valid ditolak. Pengunjung dan mentor tidak dapat mengakses bukti melalui URL langsung. |

## Rencana rilis

1. Fondasi akun, penyimpanan privat, katalog dan rekening.
2. Pemesanan, verifikasi bersamaan dan refund. Selesaikan jalur produk digital sampai undangan.
3. Akses jadwal, perubahan dan pengiriman. Uji cron, antrean, pembatasan akses, tampilan seluler dan pemulihan sebelum rilis.

## Dependensi dan risiko rilis

Ketergantungan utama meliputi MySQL yang menegakkan batasan, cron per menit, Fonnte, Gmail, dan Drive. Risiko utama berupa transfer bersamaan, kebocoran bukti, salah undang, atau pengingat terlambat. Lihat [pengujian](docs/engineering/TESTING-RULES.md) dan [operasional](docs/deployment/DEPLOYMENT.md).
