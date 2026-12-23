# Otorisasi server

Gunakan [matriks peran](../product/USER-ROLES.md) sebagai acuan. Tolak akses yang tidak diberikan secara eksplisit. Periksa setiap pembacaan, unduhan, dan perubahan meskipun tombol disembunyikan.

| Sumber | Batas query dan keputusan |
|---|---|
| Sesi mentor | Mentor aktif sesuai mentor_id dan paket memiliki pesanan paid. Batasi juga hasil detail dan pencarian. |
| Cek Pesanan | Pesanan kelas harus cocok dengan nomor pesanan dan WhatsApp. Sesi server membatasi hasil ke pesanan tersebut. Hanya kelas lunas menampilkan peserta dan jadwal. |
| Jadwal pemesan | Pesanan dari sesi masih lunas, paket sesi sesuai pesanan. Abaikan order_id dari klien. |
| Pengajuan pemesan | Hanya waktu dan alasan yang dapat diusulkan. Mentor, sumber permintaan dan keputusan ditentukan server. |
| Bukti transfer | Hanya admin aktif dapat membuka ID berkas melalui pesanan atau refund terkait. |
| Rekening dan katalog | Publik hanya memperoleh informasi aktif yang dibutuhkan saat membeli. Admin mengelola riwayat serta tautan Drive. |
| Operasi staf | Verifikasi pembayaran, perubahan langsung, refund, undangan, pengulangan pesan dan pengelolaan akun hanya untuk admin. |

Jangan izinkan assign massal pada peran, status pembayaran, harga, path atau mentor. Uji permintaan langsung lintas pemilik dan peran.
