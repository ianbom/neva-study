# Aturan bisnis

## Pesanan dan harga · NS-02–04

Satu transaksi mencakup satu paket privat atau satu produk digital. Harga berasal dari katalog saat pemesanan. Simpan nama, tarif dan total agar perubahan berikutnya tidak memengaruhi riwayat. Bila harga berubah sebelum pengiriman bukti, tandai selisih untuk pemeriksaan admin sebelum keputusan. Jangan menganggap selisih sebagai transfer baru.

`total = harga dasar + max(0, peserta − kuota dasar) × biaya tambahan`

Paket Statistika 22–25 Desember mencakup empat sesi. Kelompok 1–9 orang membayar Rp900.000, 10 orang Rp1.000.000, 12 orang Rp1.200.000. Catat nama, email, WhatsApp dan jumlah peserta saja. Pembelian digital menggunakan nama dan email, WhatsApp opsional.

Pilih satu rekening aktif. Jika rekening berubah atau paket terjual setelah transfer, pertahankan bukti di sisi pembeli dan arahkan ke admin untuk mencocokkan mutasi sebelum mencoba lagi. Jangan meminta transfer kedua. Nonaktifkan rekening terpakai tanpa menimpa identitasnya. Untuk kasus rekening lama yang sudah nonaktif saat bukti dikirim, prosedur pencatatan pengecualian masih perlu diputuskan.

## Keputusan pembayaran · NS-05–07, NS-12

| Peristiwa | Hasil |
|---|---|
| Bukti lengkap dikirim | pending, paket masih terbuka |
| Bukti tidak valid atau hanya salinan transfer yang sudah diproses | rejected dengan alasan, ajukan pesanan baru bila perlu |
| Mutasi cocok dan paket masih bebas | paid, tutup paket dan kirim kuitansi beserta kode lewat email dan WhatsApp |
| Transfer sah lain untuk paket yang sudah lunas | refund_pending setelah pemeriksaan manual |
| Transfer balik penuh selesai dan bukti disimpan | refunded |
| Mutasi cocok untuk produk digital | paid, masukkan ke daftar tunggu undangan |

Cocokkan rekening tujuan, waktu, nominal dan bukti dengan mutasi serta riwayat pesanan. Nomor referensi bank tidak disimpan. Jika ragu, pertahankan pending sampai admin memastikan transfer terpisah. Jangan menyimpulkan dua pembayaran dari dua gambar. Untuk produk digital, undang email pesanan secara manual lalu catat penerima dan waktu. Kegagalan undangan tidak mengubah status pembayaran.

## Jadwal dan pesan · NS-08–11

Satu mentor per pertemuan. Pemesan mengirim alasan dan waktu usulan untuk satu sesi miliknya. Pengajuan pending mempertahankan jadwal. Admin menyetujui (approved), menolak (rejected), atau mengubah langsung (approved dengan initiated_by_admin). Perubahan langsung yang membuat pengajuan lama kedaluwarsa membatalkan pengajuan itu (cancelled). Simpan waktu dan mentor sebelum serta sesudah. Periksa bentrok sebelum menyetujui. Beri tahu pemesan tentang keputusan.

Jadwalkan WhatsApp pada waktu mulai dikurangi delapan jam. Bila batas sudah lewat dan sesi belum dimulai, kirim segera. Lewati sesi yang sudah mulai. Perubahan waktu membatalkan pengingat lama yang belum terkirim. Terapkan [aturan pengiriman](../api/INTEGRATIONS.md).
