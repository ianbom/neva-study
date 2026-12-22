# Arsitektur Neva Study

**Aktual.** Laravel melayani halaman Inertia melalui [rute web](../routes/web.php). Fortify menangani autentikasi. React dirender dari [entrypoint](../resources/js/app.tsx). SQLite lokal berisi tabel bawaan. [Peta proyek](architecture/PROJECT-STRUCTURE.md).

**Target.** Satu aplikasi Laravel melayani halaman publik dan dashboard staf. Gunakan Inertia untuk interaksi internal, MySQL sebagai pencatat transaksi, Laravel Storage untuk unggahan, dan antrean untuk pengiriman. Tidak diperlukan API publik terpisah.

| Area | Tanggung jawab |
|---|---|
| Akun dan katalog | Fortify, otorisasi, mentor, mata pelajaran, jadwal, produk dan rekening |
| Pesanan | Perhitungan harga, bukti privat, keputusan, refund dan daftar undangan |
| Jadwal | Verifikasi kode, kepemilikan, bentrok dan riwayat |
| Komunikasi | Penjadwalan, pengiriman, deduplikasi serta percobaan ulang |

Validasi dan otorisasi mendahului perubahan. Transaksi MySQL melindungi perubahan terkait. Kegagalan basis data membatalkan perubahan dan memicu pembersihan unggahan baru yang belum dirujuk. Kegagalan layanan pesan muncul di dashboard tanpa membatalkan pembayaran. Jangan gunakan cache untuk menentukan ketersediaan paket atau izin.

[Alur](architecture/SYSTEM-FLOW.md) · [Keputusan](architecture/ADR/001-transaksi-dan-pengiriman.md) · [Kontrak](api/API-SPECIFICATION.md)
