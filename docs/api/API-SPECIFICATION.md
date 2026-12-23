# Kontrak HTTP internal

**Aktual.** Lihat [rute web](../../routes/web.php), [pengaturan](../../routes/settings.php) dan Fortify. Rute domain di tabel berikut merupakan **usulan** untuk aplikasi Inertia. Gunakan nama rute Laravel dan Wayfinder. Tidak ada komitmen API publik.

| Metode dan jalur usulan | Akses | Masukan | Hasil sukses |
|---|---|---|---|
| GET /, /paket/{id}, /produk/{id} | Publik | ID katalog | Halaman, harga, jadwal paket dan rekening aktif saat pembayaran |
| GET /courses/{course}/checkout | Publik | ID paket tersedia | Formulir, jadwal, tarif, rekening aktif dan token sesi |
| POST /courses/{course}/checkout | Publik, multipart | token, name, whatsapp, email, students, bank_account_id, image (JPG, PNG atau WebP hingga 5 MB) | Satu pesanan pending per formulir, redirect ke konfirmasi |
| GET /digital-products/{product}/checkout | Publik | ID produk tersedia | Produk, harga, rekening aktif dan token sesi |
| POST /digital-products/{product}/checkout | Publik, multipart | token, name, email, whatsapp, bank_account_id, image (JPG, PNG atau WebP hingga 5 MB) | Satu pesanan pending per formulir, redirect ke konfirmasi |
| GET /checkout/success | Sesi pemesan | Pesanan terakhir dari sesi | Nomor pesanan, nama paket atau produk, total dan status. Produk digital juga menampilkan email penerima dan status undangan. |
| GET /cek-pesanan | Publik | Identitas pesanan dari sesi | Formulir akses atau ringkasan kelas. Hanya status paid memuat peserta serta sesi. |
| POST /cek-pesanan | Publik, dibatasi | order_number, whatsapp | Regenerasi sesi, simpan satu pesanan selama 30 menit tanpa aktivitas dan redirect ke Cek Pesanan |
| DELETE /cek-pesanan | Publik | Sesi saat ini | Hapus akses dan redirect ke formulir |
| POST /cek-pesanan/sesi/{session}/perubahan | Sesi pemesan kelas lunas | original, date (YYYY-MM-DD), start (HH:mm WIB), reason | Redirect dengan pengajuan pending. Waktu selesai dihitung dari durasi sesi. |
| GET /mentor/jadwal | Mentor aktif | Rentang tanggal | Agenda pribadi |
| GET /dashboard | Admin | — | Ringkasan pekerjaan |
| GET /{halaman} | Admin | Pencarian, filter, pengurutan dan paginasi | Daftar sesuai submenu, misalnya /mata-pelajaran, /pesanan-kelas dan /notifikasi |
| GET /{halaman}/{id} | Admin | Nomor pesanan untuk transaksi dan akses Drive. ID numerik untuk notifikasi. | Detail sesuai submenu |
| GET /{koleksi}/tambah, GET /{koleksi}/{id}/edit | Admin | Koleksi paket-belajar atau produk-digital | Formulir katalog |
| POST /{koleksi}, PATCH /{koleksi}/{id} | Admin | Isian mata-pelajaran, mentor, rekening-bank, paket-belajar atau produk-digital. Untuk unggahan edit, gunakan POST multipart dengan _method=PATCH. | Data dibuat atau diperbarui |
| GET /pesanan/{order_number}/bukti-pembayaran | Admin | Nomor pesanan lunas yang sudah diverifikasi | PDF privat, tampil langsung di browser. PDF lama yang belum tersedia dibuat saat pertama diakses. |
| POST /pesanan/{order_number}/verifikasi | Admin | decision (approve, reject, duplicate untuk kelas atau refund untuk produk digital), confirmed kecuali jika ditolak, reason untuk penolakan | Pesanan pending menjadi paid, rejected atau refund_pending |
| POST /pesanan/{order_number}/refund | Admin | amount, time (WIB), reason, image bukti transfer balik | Pesanan refund_pending menjadi refunded setelah pengembalian penuh |
| POST /akses-drive/{order_number}/undangan | Admin | Nomor pesanan | Undangan tercatat memakai email pesanan |
| POST /perubahan-jadwal/{change}/keputusan | Admin | Keputusan dan catatan | Status dan jadwal terkini |
| PATCH /jadwal-belajar/sesi/{session} | Admin | Waktu, mentor dan alasan | Perubahan langsung tercatat |
| GET /berkas/{file} | Admin | ID berkas yang terkait bukti | Respons berkas privat |
| POST /notifikasi/{notification}/ulang | Admin | ID pesan gagal | Penjadwalan ulang |

Gunakan daftar rute eksplisit per koleksi. Tolak harga, peran atau status yang dipaksakan klien. Form Inertia mengembalikan kesalahan lewat redirect dan props errors. Sesi staf tidak sah kembali ke login, izin kurang menghasilkan 403, sumber tak tersedia 404, pembatasan 429. Konflik bisnis menampilkan status terkini dan instruksi tanpa mengulang transfer. Hindari data sensitif dalam URL.
