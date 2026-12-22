# Integritas dan migrasi

**Direncanakan** · [Aturan produk](../product/BUSINESS-RULES.md) · [Sumber DBML](../../database/neva-study.dbml)

## Target MySQL

- Verifikasi versi server hosting. Indeks ekspresi tersedia sejak MySQL 8.0.13 dan penegakan CHECK sejak 8.0.16. Uji DDL dan kasus gagal pada versi target. Jika tidak didukung, usulkan kolom hasil perhitungan berindeks unik atau peningkatan server sebelum rilis.
- Terapkan indeks unik pada hasil `CASE WHEN role = 'admin' THEN 1 END` dan `CASE WHEN status = 'paid' THEN course_package_id END`. NULL memungkinkan banyak mentor, pesanan tertunda dan pembelian digital. Indeks pertama membatasi maksimum satu admin. Lindungi admin tunggal dari penghapusan dan penurunan peran.
- Pertahankan keunikan pasangan disk dan path, nomor sesi dalam paket, nomor pesanan, hash kode, email akun, kunci deduplikasi, serta satu refund dan satu undangan per pesanan. Pertahankan indeks pencarian DBML untuk mentor, status, email pemesan dan jadwal kirim.
- Pastikan tepat satu item. Pesanan kursus wajib memiliki WhatsApp dan jumlah positif. Harga mengikuti perhitungan server. Pesanan digital tidak memakai jumlah peserta atau tarif tambahan. Cek waktu selesai sesudah mulai, harga dan ukuran nonnegatif, refund positif.
- Gunakan foreign key dengan penghapusan terbatas untuk data yang dirujuk. Kunci rekening saat memeriksa status aktif dan mencatat pesanan. Tolak perubahan identitas rekening terpakai. Periksa peran mentor dan kesesuaian sesi dengan paket pesanan pada server.

## Transaksi kritis

1. Setelah cek mutasi, kunci baris paket lalu pesanan dalam transaksi. Baca ulang status dan pemenang. Permintaan berulang pada keputusan final tidak membuat efek baru. Transaksi valid yang kalah masuk antrean refund setelah dikonfirmasi sebagai transfer terpisah.
2. Simpan keputusan dan catatan notifikasi secara atomik. Jalankan pengiriman sesudah commit. Bila terjadi konflik unik, baca ulang pemenang dan minta pemeriksaan mutasi sebelum refund.
3. Untuk perubahan jadwal, kunci mentor terkait dalam urutan ID konsisten lalu sesi. Cocokkan waktu dan mentor lama dengan kondisi terkini. Cegah bentrok jika awal sesi lain lebih kecil dari akhir usulan dan akhirnya lebih besar dari awal usulan. Perbarui sesi, riwayat dan antrean pengingat dalam satu transaksi.
4. Catat bukti refund dan status refunded bersama. Cocokkan nominal dengan total. Undangan hanya berlaku untuk pesanan digital lunas.

## Urutan migrasi mendatang

Basis aktual berupa migrasi starter Laravel dengan SQLite lokal. Audit akun lama sebelum menambahkan peran wajib. Buat files, perluas users, lanjutkan katalog dan rekening, pertemuan, pesanan, lalu tabel turunannya. Jangan memberi peran admin secara otomatis kepada akun lama. Uji migrasi dan pemulihan dengan salinan data terisolasi. Jangan hapus riwayat transaksi bersama item katalog. Retensi bukti, log dan cadangan menunggu keputusan pemilik.
