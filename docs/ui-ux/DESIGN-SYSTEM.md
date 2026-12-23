# Sistem desain awal

**Usulan** berdasarkan tema shadcn/ui new-york pada [konfigurasi](../../components.json).

| Elemen | Pedoman |
|---|---|
| Teks antarmuka | Gunakan teks siap terbit pada halaman, dialog, pratinjau, dan dokumen cetak. Jangan tampilkan label atau kalimat seperti “demo”, “simulasi”, “contoh”, atau penanda sementara sejenis. Jelaskan status dan hasil tindakan yang sebenarnya. |
| Warna | Ambil background, foreground, primary, muted dan destructive dari tema. Gunakan teks serta ikon untuk membedakan status. |
| Tipografi | Instrument Sans dengan fallback sistem. Teks isi 16 px, judul 24–32 px, angka nominal rata kanan pada tabel. |
| Jarak | Kelipatan 4 px. Jarak antarfield 16 px dan antarbagian 24–32 px. |
| Tata letak | Satu kolom di ponsel. Mulai lebar md, tempatkan ringkasan transaksi di samping formulir jika muat. |
| Aksesibilitas | Target kontras 4,5:1 untuk teks normal, fokus terlihat, label eksplisit dan kontrol sentuh sekitar 44 px. |

Tampilkan tanggal dengan nama bulan dan jam berlabel WIB sementara asumsi zona waktu berlaku. Gunakan pemisah ribuan Indonesia. Uji lebar 360, 768, dan 1280 px serta pembesaran 200%.

## Kapitalisasi Teks

Awali setiap kata dengan huruf kapital, termasuk kata penghubung dan kata depan. Contoh yang benar adalah **Data Pemesan**, **Ringkasan Pesanan** dan **Kembali Ke Produk Digital**. Terapkan pada judul tab, judul halaman, menu, label, tombol, tabel, dialog, pesan dan teks penjelas di seluruh situs serta bukti pembayaran.

Gunakan `text-transform: capitalize` dari gaya dasar di `resources/css/app.css`. Ikuti aturan yang sama di templat cetak mandiri. Pertahankan ejaan NAVA Study, WhatsApp, PDF dan WIB. Gunakan `<bdi>` atau `normal-case` untuk nilai yang harus tampil persis seperti sumbernya, termasuk alamat email, URL, kode dan nama berkas. Jangan mengubah nilai input atau data tersimpan.
