# Rencana pengujian

**Direncanakan** · Gunakan Pest dan database uji terisolasi. Baca skill testing-best-practices sebelum menulis tes. Gunakan factory dan tiruan untuk Storage, HTTP, email, antrean, dan waktu. Jangan gunakan rekening, kontak, atau token nyata.

| ID | Skenario penting |
|---|---|
| NS-01, NS-08 | Registrasi tertutup, admin kedua, akun nonaktif, URL sesi mentor lain, akses bukti tanpa izin |
| NS-02–04 | 0, 1, 9, 10 dan 12 peserta, total palsu, dua item, angka nol di depan rekening, rekening nonaktif, riwayat tidak berubah |
| NS-05–06 | Dua koneksi MySQL menyetujui paket yang sama, klik ganda, bukti sama, dua transfer sah, bukti refund hilang, rollback |
| NS-07, NS-09 | Kode salah dan lintas pesanan, penolakan, perubahan langsung, bentrok, dua sesi bersebelahan, usulan kedaluwarsa |
| NS-10–11 | Pergantian hari, tepat delapan jam, kurang dari delapan jam, sesi terlewat, pembatalan lama, kegagalan satu kanal dan retry |
| NS-12–13 | Pembelian digital berulang, undangan ganda, email salah, MIME palsu, ukuran berlebih dan berkas privat |

Jalankan `php artisan test --compact --filter=NamaTes` untuk kasus terkait. Gunakan `composer types:check`, `npm run check`, `npm run types:check` dan `npm run build` sesuai dampak. Uji konkurensi pada MySQL asli. SQLite tidak cukup untuk membuktikan perilaku penguncian MySQL. Periksa akses keyboard, pembaca layar, ponsel dan desktop untuk perubahan UI.
