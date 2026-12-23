# ADR 001 · Penguncian paket dan pengiriman

**Disepakati untuk rancangan, 22 Desember 2026.** Berlaku untuk NS-05–07 dan NS-10–11.

**Pembaruan NS-07, 23 Desember 2026.** [Cek Pesanan](../../security/AUTHENTICATION.md) menggantikan kode acak terpisah dengan pasangan nomor pesanan dan WhatsApp. Jadwal hanya tersedia untuk pesanan kelas lunas. Keputusan lain tetap berlaku.

Pembayaran diperiksa lewat mutasi. Dua kelompok bisa mentransfer sebelum admin memutuskan. Hosting menyediakan cron per menit dan keberadaan worker permanen belum dipastikan.

| Keputusan | Alternatif yang dipertimbangkan | Konsekuensi |
|---|---|---|
| Kunci paket saat persetujuan dengan transaksi dan indeks unik MySQL | Reservasi saat formulir dibuka | Paket tetap tersedia sebelum lunas. Admin perlu menangani transfer kedua. |
| Simpan kode acak terpisah dari nomor transaksi | Akun untuk tiap pelajar | Akses tanpa login memerlukan pembatasan percobaan dan perlindungan kode. |
| Catat antrean pesan dan proses setelah commit | Mengirim dalam request persetujuan | Kegagalan provider terpisah dari pembayaran. Pantau cron dan keterlambatan antrean. |
| Simpan berkas privat di Laravel Storage | Menaruh bukti pada URL publik | Setiap pembacaan bukti membutuhkan pemeriksaan izin. |

Tinjau ulang bila mekanisme pembayaran berubah atau hosting tidak mendukung batasan dan penjadwalan yang disyaratkan.
