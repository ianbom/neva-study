# Kamus data target

[ERD](ERD.md) · [DBML](../../database/neva-study.dbml) · [Aturan lintas kolom](DATABASE-RULES.md)

Kolom tanpa default eksplisit mengikuti nullability dan input aplikasi. Nominal berupa rupiah bulat. Waktu disimpan dalam UTC. Tipe enum berikut menggunakan nilai persis seperti di DBML.

- `user_role` — admin, mentor
- `product_type` — video, pdf
- `order_status` — pending, paid, rejected, refund_pending, refunded
- `change_status` — pending, approved, rejected, cancelled
- `notification_channel` — whatsapp, email
- `notification_type` — payment_submitted, payment_approved, payment_rejected, schedule_reminder, schedule_changed, schedule_rejected, refund_completed, drive_invited
- `notification_status` — pending, processing, sent, failed, cancelled

## files

Metadata dan lokasi semua unggahan. Simpan bukti pembayaran dan pengembalian dana di penyimpanan privat.

| Kolom | Tipe | NULL | Ketentuan | Fungsi |
|---|---|---|---|---|
| `id` | bigint | Tidak | pk, increment | ID unik berkas. |
| `original_name` | varchar(255) | Tidak | — | Nama asli berkas saat diunggah. |
| `disk` | varchar(50) | Tidak | — | Nama penyimpanan tempat berkas disimpan. |
| `path` | varchar(512) | Tidak | — | Lokasi relatif berkas di dalam penyimpanan. |
| `mime_type` | varchar(127) | Tidak | — | Jenis MIME yang terdeteksi dari isi berkas. |
| `extension` | varchar(20) | Ya | — | Ekstensi berkas tanpa titik, jika tersedia. |
| `size_bytes` | bigint | Tidak | check: `size_bytes >= 0` | Ukuran berkas dalam byte. |
| `created_at` | timestamp | Ya | — | Waktu pencatatan data. |
| `updated_at` | timestamp | Ya | — | Waktu terakhir data diperbarui. |

## users

Akun untuk satu admin dan para mentor. Identitas pemesan disimpan pada pesanan.

| Kolom | Tipe | NULL | Ketentuan | Fungsi |
|---|---|---|---|---|
| `id` | bigint | Tidak | pk, increment | ID unik akun. |
| `name` | varchar(255) | Tidak | — | Nama lengkap admin atau mentor. |
| `email` | varchar(255) | Tidak | unique | Alamat email untuk masuk ke akun. |
| `email_verified_at` | timestamp | Ya | — | Waktu alamat email diverifikasi. |
| `password` | varchar(255) | Tidak | — | Hash kata sandi akun. |
| `role` | user_role | Tidak | — | Hak akses akun sebagai admin atau mentor. |
| `phone` | varchar(20) | Ya | — | Nomor telepon pemilik akun. |
| `photo_file_id` | bigint | Ya | ref: > files.id | Berkas foto profil. |
| `is_active` | boolean | Tidak | default: true | Menentukan apakah akun dapat digunakan untuk masuk. |
| `remember_token` | varchar(100) | Ya | — | Token untuk mengingat sesi masuk. |
| `two_factor_secret` | text | Ya | — | Kunci rahasia autentikasi dua faktor yang terenkripsi. |
| `two_factor_recovery_codes` | text | Ya | — | Kode pemulihan terenkripsi untuk akses darurat. |
| `two_factor_confirmed_at` | timestamp | Ya | — | Waktu aktivasi autentikasi dua faktor dikonfirmasi. |
| `created_at` | timestamp | Ya | — | Waktu pencatatan data. |
| `updated_at` | timestamp | Ya | — | Waktu terakhir data diperbarui. |

## subjects

Daftar mata pelajaran untuk mengelompokkan paket belajar dan produk digital.

| Kolom | Tipe | NULL | Ketentuan | Fungsi |
|---|---|---|---|---|
| `id` | bigint | Tidak | pk, increment | ID unik mata pelajaran. |
| `name` | varchar(150) | Tidak | unique | Nama mata pelajaran dalam katalog. |
| `description` | text | Ya | — | Ringkasan materi yang dipelajari. |
| `image_file_id` | bigint | Ya | ref: > files.id | Berkas gambar mata pelajaran. |
| `is_active` | boolean | Tidak | default: true | Menentukan apakah mata pelajaran ditampilkan di katalog. |
| `created_at` | timestamp | Ya | — | Waktu pencatatan data. |
| `updated_at` | timestamp | Ya | — | Waktu terakhir data diperbarui. |

## course_packages

Satu paket mencakup rangkaian pertemuan privat untuk satu kelompok. Admin menentukan jadwal sebelum paket dijual.

| Kolom | Tipe | NULL | Ketentuan | Fungsi |
|---|---|---|---|---|
| `id` | bigint | Tidak | pk, increment | ID unik paket belajar. |
| `subject_id` | bigint | Tidak | ref: > subjects.id | Mata pelajaran paket sekaligus sumber gambar sampulnya. |
| `name` | varchar(255) | Tidak | — | Nama paket yang ditampilkan kepada pemesan. |
| `description` | text | Ya | — | Rincian materi dan fasilitas paket. |
| `base_price` | bigint | Tidak | check: `base_price >= 0` | Harga dasar kelompok hingga jumlah peserta yang termasuk dalam paket. |
| `included_students` | int | Tidak | check: `included_students > 0` | Jumlah peserta yang sudah tercakup dalam harga dasar. |
| `extra_student_price` | bigint | Tidak | check: `extra_student_price >= 0` | Biaya per peserta di atas jumlah yang termasuk dalam paket. |
| `is_active` | boolean | Tidak | default: true | Menentukan apakah paket ditawarkan selama belum ada pesanan lunas. |
| `created_at` | timestamp | Ya | — | Waktu pencatatan data. |
| `updated_at` | timestamp | Ya | — | Waktu terakhir data diperbarui. |

## course_sessions

Jadwal pertemuan tatap muka dengan satu mentor per sesi. Mentor hanya melihat jadwal miliknya untuk paket yang sudah dibayar.

| Kolom | Tipe | NULL | Ketentuan | Fungsi |
|---|---|---|---|---|
| `id` | bigint | Tidak | pk, increment | ID unik pertemuan. |
| `course_package_id` | bigint | Tidak | ref: > course_packages.id | Paket belajar yang memuat pertemuan ini. |
| `mentor_id` | bigint | Tidak | ref: > users.id | Akun mentor yang mengajar pertemuan ini. |
| `session_number` | int | Tidak | check: `session_number > 0` | Urutan pertemuan dalam paket. |
| `title` | varchar(255) | Ya | — | Topik pertemuan. |
| `starts_at` | datetime | Tidak | — | Waktu mulai pertemuan. |
| `ends_at` | datetime | Tidak | — | Waktu selesai pertemuan. |
| `notes` | text | Ya | — | Catatan pelaksanaan seperti lokasi atau ruangan. |
| `created_at` | timestamp | Ya | — | Waktu pencatatan data. |
| `updated_at` | timestamp | Ya | — | Waktu terakhir data diperbarui. |

## digital_products

Katalog video dan PDF yang aksesnya diberikan melalui Google Drive setelah pembayaran disetujui.

| Kolom | Tipe | NULL | Ketentuan | Fungsi |
|---|---|---|---|---|
| `id` | bigint | Tidak | pk, increment | ID unik produk digital. |
| `subject_id` | bigint | Ya | ref: > subjects.id | Mata pelajaran terkait, jika ada. |
| `name` | varchar(255) | Tidak | — | Nama produk dalam katalog. |
| `description` | text | Ya | — | Ringkasan isi produk digital. |
| `type` | product_type | Tidak | — | Format materi yang dijual, video atau PDF. |
| `image_file_id` | bigint | Ya | ref: > files.id | Berkas gambar sampul produk. |
| `price` | bigint | Tidak | check: `price >= 0` | Harga jual produk dalam rupiah. |
| `drive_url` | text | Tidak | — | Tautan Google Drive yang digunakan admin untuk memberikan akses secara manual. |
| `is_active` | boolean | Tidak | default: true | Menentukan apakah produk tersedia untuk dibeli. |
| `created_at` | timestamp | Ya | — | Waktu pencatatan data. |
| `updated_at` | timestamp | Ya | — | Waktu terakhir data diperbarui. |

## bank_accounts

Admin mengelola rekening tujuan kursus dan produk digital. Pertahankan identitas rekening yang sudah dipakai. Nonaktifkan rekening lama dan tambahkan rekening baru untuk penggantian.

| Kolom | Tipe | NULL | Ketentuan | Fungsi |
|---|---|---|---|---|
| `id` | bigint | Tidak | pk, increment | ID rekening tujuan transfer. |
| `bank_name` | varchar(100) | Tidak | — | Nama bank penerima transfer. |
| `account_number` | varchar(50) | Tidak | — | Nomor rekening dalam bentuk teks agar nol di depan tetap tersimpan. |
| `account_holder` | varchar(255) | Tidak | — | Nama pemilik rekening untuk dicocokkan sebelum transfer. |
| `is_active` | boolean | Tidak | default: true | Hanya rekening aktif yang dapat dipilih untuk pesanan baru. |
| `created_at` | timestamp | Ya | — | Waktu rekening ditambahkan. |
| `updated_at` | timestamp | Ya | — | Waktu perubahan terakhir. |

## orders

Satu transfer penuh per pesanan. Hanya status paid yang mengunci paket. Transfer valid lain untuk paket yang sudah terjual masuk refund_pending. Bukti tidak valid ditolak.

| Kolom | Tipe | NULL | Ketentuan | Fungsi |
|---|---|---|---|---|
| `id` | bigint | Tidak | pk, increment | ID unik pesanan. |
| `order_number` | varchar(40) | Tidak | unique | Nomor referensi unik untuk pelacakan transaksi. |
| `bank_account_id` | bigint | Tidak | ref: > bank_accounts.id | Rekening tujuan yang dipilih pembeli untuk pembayaran ini. |
| `course_package_id` | bigint | Ya | ref: > course_packages.id | Paket yang dibeli, kosong untuk produk digital. |
| `digital_product_id` | bigint | Ya | ref: > digital_products.id | Produk yang dibeli, kosong untuk paket belajar. |
| `customer_name` | varchar(255) | Tidak | — | Nama pembeli atau perwakilan kelompok. |
| `customer_email` | varchar(255) | Tidak | — | Alamat penerima kuitansi dan undangan Google Drive untuk produk digital. |
| `customer_whatsapp` | varchar(20) | Ya | — | Wajib untuk checkout baru kelas dan produk digital. Data lama dapat kosong. |
| `delivery_enabled` | boolean | Tidak | false | Izin pengiriman checkout baru. Pesanan lama dan seeder tetap diblokir. |
| `item_name` | varchar(255) | Tidak | — | Nama paket atau produk saat dipesan. |
| `student_count` | int | Ya | — | Jumlah seluruh peserta dalam kelompok. |
| `base_price` | bigint | Tidak | check: `base_price >= 0` | Harga dasar paket atau harga produk saat dipesan. |
| `included_students` | int | Ya | — | Jumlah peserta yang tercakup dalam harga dasar saat dipesan. |
| `extra_student_price` | bigint | Ya | — | Tarif per peserta tambahan saat dipesan. |
| `total_price` | bigint | Tidak | check: `total_price >= 0` | Jumlah yang harus ditransfer setelah memperhitungkan peserta tambahan. |
| `payment_proof_file_id` | bigint | Tidak | ref: > files.id | Berkas bukti transfer yang diunggah pemesan untuk verifikasi manual. |
| `payment_receipt_file_id` | bigint | Ya | ref: > files.id | PDF privat untuk email persetujuan dan pengiriman ulang. |
| `payment_submitted_at` | datetime | Tidak | — | Waktu pemesan menyerahkan bukti transfer. |
| `status` | order_status | Tidak | default: 'pending' | Tahap verifikasi pembayaran atau pengembalian dana. |
| `reviewed_at` | datetime | Ya | — | Waktu admin memutuskan hasil verifikasi pembayaran. |
| `rejection_reason` | text | Ya | — | Alasan admin menolak bukti pembayaran. |
| `access_code_hash` | varchar(64) | Ya | unique | Hash kode akses lama yang dipertahankan di skema. |
| `access_code_encrypted` | text | Ya | — | Salinan terenkripsi kode akses lama yang dipertahankan di skema. |
| `created_at` | timestamp | Ya | — | Waktu pencatatan data. |
| `updated_at` | timestamp | Ya | — | Waktu terakhir data diperbarui. |

## schedule_changes

Riwayat pengajuan dan perubahan jadwal per pertemuan untuk pesanan lunas. Jadwal lama berlaku sampai admin menyetujui. Perubahan langsung oleh admin dicatat sebagai approved.

| Kolom | Tipe | NULL | Ketentuan | Fungsi |
|---|---|---|---|---|
| `id` | bigint | Tidak | pk, increment | ID unik perubahan jadwal. |
| `course_session_id` | bigint | Tidak | ref: > course_sessions.id | Pertemuan yang jadwalnya diubah. |
| `order_id` | bigint | Tidak | ref: > orders.id | Pesanan lunas yang terkait dengan pertemuan. |
| `old_starts_at` | datetime | Tidak | — | Waktu mulai sebelum perubahan. |
| `old_ends_at` | datetime | Tidak | — | Waktu selesai sebelum perubahan. |
| `old_mentor_id` | bigint | Tidak | ref: > users.id | Mentor sebelum perubahan. |
| `new_starts_at` | datetime | Tidak | — | Usulan waktu mulai pengganti. |
| `new_ends_at` | datetime | Tidak | — | Usulan waktu selesai pengganti. |
| `new_mentor_id` | bigint | Tidak | ref: > users.id | Mentor pada jadwal baru, dapat sama dengan sebelumnya. |
| `reason` | text | Tidak | — | Alasan pengajuan atau perubahan langsung. |
| `initiated_by_admin` | boolean | Tidak | — | Bernilai benar untuk perubahan langsung oleh admin dan salah untuk pengajuan pemesan. |
| `status` | change_status | Tidak | default: 'pending' | Tahap persetujuan perubahan jadwal. |
| `reviewed_at` | datetime | Ya | — | Waktu admin memutuskan pengajuan atau menerapkan perubahan langsung. |
| `admin_notes` | text | Ya | — | Keterangan keputusan admin, termasuk alasan penolakan. |
| `created_at` | timestamp | Ya | — | Waktu pencatatan data. |
| `updated_at` | timestamp | Ya | — | Waktu terakhir data diperbarui. |

## refunds

Admin mencatat bukti transfer balik setelah mengembalikan dana penuh dan mengubah status pesanan menjadi refunded.

| Kolom | Tipe | NULL | Ketentuan | Fungsi |
|---|---|---|---|---|
| `id` | bigint | Tidak | pk, increment | ID unik pengembalian dana. |
| `order_id` | bigint | Tidak | unique, ref: - orders.id | Pesanan yang dananya dikembalikan. |
| `amount` | bigint | Tidak | check: `amount > 0` | Nominal yang ditransfer kembali dalam rupiah. |
| `reason` | text | Tidak | — | Alasan pengembalian dana. |
| `refund_proof_file_id` | bigint | Tidak | ref: > files.id | Berkas bukti transfer balik kepada pemesan. |
| `refunded_at` | datetime | Tidak | — | Waktu transfer pengembalian dana dilakukan. |
| `created_at` | timestamp | Ya | — | Waktu pencatatan data. |
| `updated_at` | timestamp | Ya | — | Waktu terakhir data diperbarui. |

## drive_invitations

Pesanan digital lunas tanpa catatan undangan masih menunggu pemberian akses Google Drive oleh admin.

| Kolom | Tipe | NULL | Ketentuan | Fungsi |
|---|---|---|---|---|
| `id` | bigint | Tidak | pk, increment | ID unik undangan Google Drive. |
| `order_id` | bigint | Tidak | unique, ref: - orders.id | Pesanan produk digital yang sudah dibayar. |
| `invited_email` | varchar(255) | Tidak | — | Alamat email yang menerima akses Google Drive. |
| `invited_at` | datetime | Tidak | — | Waktu admin mengirim undangan Google Drive. |
| `created_at` | timestamp | Ya | — | Waktu pencatatan data. |
| `updated_at` | timestamp | Ya | — | Waktu terakhir data diperbarui. |

## notifications

Kuitansi PDF dikirim melalui email. Petunjuk Cek Pesanan kelas dikirim melalui WhatsApp dan email. Pengingat WhatsApp dikirim 8 jam sebelum sesi atau segera jika tersisa kurang dari 8 jam dan sesi belum mulai. Batalkan pengingat lama saat jadwal berubah. Admin dapat mengirim ulang pesan gagal.

| Kolom | Tipe | NULL | Ketentuan | Fungsi |
|---|---|---|---|---|
| `id` | bigint | Tidak | pk, increment | ID unik notifikasi. |
| `order_id` | bigint | Tidak | ref: > orders.id | Pesanan yang menjadi dasar pengiriman pesan. |
| `course_session_id` | bigint | Ya | ref: > course_sessions.id | Pertemuan terkait untuk pengingat atau perubahan jadwal. |
| `channel` | notification_channel | Tidak | — | Saluran pengiriman melalui WhatsApp atau email. |
| `type` | notification_type | Tidak | — | Peristiwa yang memicu pengiriman pesan. |
| `recipient` | varchar(255) | Tidak | — | Nomor WhatsApp atau alamat email tujuan. |
| `message_encrypted` | text | Tidak | — | Isi pesan terenkripsi untuk pengiriman dan percobaan ulang. |
| `status` | notification_status | Tidak | default: 'pending' | Tahap pemrosesan dan hasil pengiriman pesan. |
| `scheduled_at` | datetime | Tidak | — | Waktu saat pesan dijadwalkan untuk dikirim. |
| `sent_at` | datetime | Ya | — | Waktu pesan berhasil dikirim. |
| `provider` | varchar(50) | Ya | — | Nama layanan pengiriman seperti Fonnte atau Gmail. |
| `provider_message_id` | varchar(255) | Ya | — | Nomor referensi pesan dari layanan pengiriman. |
| `deduplication_key` | varchar(255) | Tidak | unique | Kunci unik untuk mencegah pengiriman ganda atas peristiwa yang sama pada satu saluran. |
| `attempts` | int | Tidak | default: 0 | Jumlah percobaan pengiriman termasuk pengiriman ulang. |
| `error_message` | text | Ya | — | Keterangan kegagalan pengiriman terakhir. |
| `created_at` | timestamp | Ya | — | Waktu pencatatan data. |
| `updated_at` | timestamp | Ya | — | Waktu terakhir data diperbarui. |
