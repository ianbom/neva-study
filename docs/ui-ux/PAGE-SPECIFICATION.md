# Halaman dan interaksi target

| Pengguna dan halaman | Tindakan utama | Kosong, gagal atau selesai |
|---|---|---|
| Publik · beranda | Kenali layanan NAVA Study, pilih mata kuliah dan buka paket tatap muka | Arahkan pertanyaan dan pendaftaran ke Instagram resmi NAVA Study |
| Publik · katalog paket belajar | Cari nama paket atau mata kuliah. Buka Lihat Detail untuk jadwal WIB dan biaya peserta. | Tampilkan pesan saat katalog kosong dan cara menghapus pencarian bila hasil kosong |
| Detail paket | Periksa semua sesi dan tarif, lalu pilih Pesan Kelas | Cegah pembukaan formulir baru bila paket sudah terjual |
| Publik · produk digital | Cari produk di `/digital-products`, pilih jenis produk, lalu buka rincian. | Tampilkan pesan saat katalog kosong dan tombol Hapus filter bila pencarian tidak cocok. |
| Detail produk | Periksa format, harga dan keterangan materi. Pilih Beli Sekarang. | Jelaskan bahwa admin mengirim undangan Drive setelah verifikasi pembayaran. |
| Pembayaran produk digital | Isi nama dan email penerima Drive, pilih rekening dan unggah bukti transfer. WhatsApp opsional. | Tampilkan nomor pesanan, total, email penerima dan status verifikasi atau undangan. |
| Pembayaran kelas | Isi nama, WhatsApp, email dan jumlah pelajar. Periksa total, pilih rekening dan unggah bukti transfer privat. | Tanpa rekening aktif, hentikan transfer. Jika identitas rekening berubah, simpan bukti dan hubungi admin tanpa transfer ulang. |
| Konfirmasi | Salin nomor pesanan dan pahami status pending | Pisahkan nomor referensi dari kode akses yang dikirim setelah lunas |
| Dokumen pembayaran | Periksa rincian biaya kelas atau produk digital di ponsel atau cetak A4 | Terbitkan bukti pembayaran hanya untuk pesanan lunas dengan waktu verifikasi tercatat. Sembunyikan kode akses dan tautan privat. |
| Cek jadwal | Masukkan kode, pilih sesi dan usulkan waktu baru | Pesan generik untuk kode salah. Tampilkan waktu lama selama pending |
| Staf · masuk | Masuk dengan akun aktif | Arahkan sesuai peran. Jangan tampilkan pendaftaran pelajar |
| Mentor · dashboard dan agenda | Baca pertemuan berikutnya dan agenda berdasarkan tanggal | Tampilkan keterangan bila belum ditugaskan |
| Admin | Buka [daftar kerja](admin/DESIGN.md) | Tampilkan filter dan jumlah pekerjaan tersisa |

Enam halaman autentikasi staf memakai [layout bersama](../../resources/js/layouts/auth/auth-split-layout.tsx) mengikuti shadcn/ui login-02. Lebar formulir maksimal 320 px. Mulai 1024 px, foto belajar mengisi kolom kanan. Pada halaman masuk dan konfirmasi kata sandi, tampilkan opsi passkey di bawah formulir jika perangkat mendukungnya.

Saat memuat, pertahankan ruang konten dan beri penanda status yang dapat dibaca pembaca layar. Saat gagal, pertahankan input nonsensitif dan fokuskan pesan kesalahan. Saat sukses, tampilkan hasil dan tindakan berikutnya. Minta pemilihan ulang berkas jika browser membersihkan input.
