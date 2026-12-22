# Kontrak HTTP internal

**Aktual.** Lihat [rute web](../../routes/web.php), [pengaturan](../../routes/settings.php) dan Fortify. Rute domain di tabel berikut merupakan **usulan** untuk aplikasi Inertia. Gunakan nama rute Laravel dan Wayfinder. Tidak ada komitmen API publik.

| Metode dan jalur usulan | Akses | Masukan | Hasil sukses |
|---|---|---|---|
| GET /, /paket/{id}, /produk/{id} | Publik | ID katalog | Halaman, harga, jadwal paket dan rekening aktif saat pembayaran |
| POST /pesanan | Publik, multipart | Satu ID item, bank_account_id, nama, email, bukti, jumlah dan WhatsApp jika kursus | Redirect ke konfirmasi pending dengan nomor referensi |
| POST /jadwal/akses | Publik terbatas | Kode acak melalui body | Sesi akses terbatas ke pesanan lunas dan redirect ke jadwal |
| GET /jadwal | Sesi pemesan | Identitas pesanan dari sesi | Daftar pertemuan milik pemesan |
| POST /jadwal/{id}/perubahan | Sesi pemesan | Awal, akhir dan alasan | Redirect dengan pengajuan pending |
| GET /mentor/jadwal | Mentor aktif | Rentang tanggal | Agenda pribadi |
| GET /admin | Admin | Filter status dan waktu | Ringkasan pekerjaan |
| GET, POST, PATCH /admin/{koleksi} atau /admin/{koleksi}/{id} | Admin | Field sesuai formulir mentor, mata pelajaran, paket, sesi, rekening atau produk | Daftar, pembuatan atau perubahan termasuk nonaktifkan |
| POST /admin/pesanan/{id}/verifikasi | Admin | Keputusan dan alasan bila ditolak | Status hasil pemeriksaan server |
| POST /admin/pesanan/{id}/refund | Admin | Nominal, waktu, alasan, bukti balik | Refunded |
| POST /admin/pesanan/{id}/undangan | Admin | Email pesanan dan waktu | Undangan tercatat |
| POST /admin/perubahan/{id}/keputusan | Admin | Keputusan dan catatan | Status dan jadwal terkini |
| POST /admin/sesi/{id}/perubahan | Admin | Waktu, mentor dan alasan | Perubahan langsung tercatat |
| GET /admin/berkas/{id} | Admin | ID berkas yang terkait bukti | Respons berkas privat |
| GET /admin/notifikasi, POST /admin/notifikasi/{id}/ulang | Admin | Filter atau ID pesan gagal | Daftar atau penjadwalan ulang |

Gunakan daftar rute eksplisit per koleksi. Tolak harga, peran atau status yang dipaksakan klien. Form Inertia mengembalikan kesalahan lewat redirect dan props errors. Sesi staf tidak sah kembali ke login, izin kurang menghasilkan 403, sumber tak tersedia 404, pembatasan 429. Konflik bisnis menampilkan status terkini dan instruksi tanpa mengulang transfer. Hindari data sensitif dalam URL.
