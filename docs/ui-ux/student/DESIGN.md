# NAVA Study | Panduan desain halaman pelajar

[Brief NAVA Study](../../NAVA_Study_Company_Profile_Website_Brief_Updated.md) menjadi acuan untuk isi beranda, katalog paket belajar dan halaman tentang NAVA. Gunakan bahasa Indonesia, sapaan “kamu”, logo horizontal NAVA Study serta monogram untuk ikon situs. [Coursiva](https://coursiva.framer.website/) menjadi acuan tata letak dan gerak. [Dashboard admin](../admin/DESIGN.md) memiliki panduan terpisah.

Ikuti [aturan teks antarmuka](../DESIGN-SYSTEM.md). Gunakan teks siap terbit pada semua halaman dan bukti pembayaran, termasuk pratinjau. Jangan tambahkan penanda seperti “demo”, “simulasi”, atau “contoh”.

## Warna dan tipografi

Batasi tema pada `.student` dan dialog `.student-contact`. Tampilan publik tetap terang ketika tema akun gelap. Pertahankan warna fotografi.

| Token                | HEX       | Pemakaian                                                                |
| -------------------- | --------- | ------------------------------------------------------------------------ |
| `--student-primary`  | `#4B146C` | Teks utama, tombol, latar Learning Paths, Mentors, hero About dan footer |
| `--student-gold`     | `#E5B135` | Indikator jalur, penanda pilihan, hover tombol dan aksen di atas ungu    |
| `--student-lavender` | `#F4E8FC` | Header, hero terang, bagian tiket, panel ajakan dan judul di atas ungu   |
| `--student-surface`  | `#FFFFFF` | Bidang baca, foto, kontrol dan isi di atas ungu                          |
| `--student-muted`    | `#62566B` | Keterangan sekunder di atas putih                                        |

Ikuti [kapitalisasi teks](../DESIGN-SYSTEM.md#kapitalisasi-teks) di semua halaman pelajar. Gunakan Big Shoulders 900 untuk wordmark dan judul utama, 800 untuk nama, angka dan subjudul. Gunakan Geist untuk paragraf dan tombol, serta Geist Mono 500 untuk pita mata pelajaran. Font tersimpan di `resources/fonts`. Foto ada di `public/coursiva`. Pertahankan potongan foto dengan `object-fit: cover`, kecuali potret transparan beranda yang harus terlihat utuh sampai batas pita.

Gunakan judul bagian langsung. Hapus label dan nomor dekoratif dalam kurung siku.

| Ukuran dalam piksel       | Ponsel < 810 | Tablet 810–1199 | Desktop ≥ 1200 |
| ------------------------- | -----------: | --------------: | -------------: |
| Tepi konten               |           20 |              32 |             40 |
| Tinggi header             |           64 |              64 |             80 |
| Wordmark maksimum         |           90 |             190 |            290 |
| Judul hero beranda        |           42 |              48 |             52 |
| Judul Courses dan About   |           54 |              76 |             96 |
| Judul bagian              |           44 |              56 |             64 |
| Nama kursus dan mentor    |           22 |              24 |             26 |
| Paragraf pengantar        |           16 |              17 |             18 |
| Jarak atas bagian standar |           72 |              96 |            120 |
| Jarak judul ke isi        |           36 |              44 |             56 |

Kontainer maksimal 1440 px di tengah. Gunakan tinggi baris 80% pada wordmark, 86% pada headline beranda, 90% pada judul bagian dan 150% pada paragraf pengantar. Perkecil wordmark bila lebar layar tidak cukup. Gunakan sudut siku, garis tipis, tekstur grain halus pada bidang lavender, dan lingkaran orbit di belakang konten.

## Komponen bersama

- Header melekat di atas dengan logo menuju beranda. Beranda, katalog dan Tentang NAVA memakai navigasi dan footer yang sama. Header menampilkan Masuk atau Dasbor sesuai sesi pengguna. Tampilkan menu ringkas di bawah 1200 px.
- Tombol utama setinggi 52 px memiliki sel teks dan panah diagonal terpisah. Saat disorot, latar berubah emas dengan teks ungu.
- Footer memuat navigasi, slogan **Understand More, Achieve Better.**, Instagram resmi dan akses ke dialog minat.
- Nama dan email wajib diisi pada formulir minat. Pengunjung dapat memilih mata kuliah atau paket dari katalog saat berada di halaman paket. Jelaskan bahwa pesan tidak dikirim atau disimpan. Arahkan pendaftaran ke Instagram resmi.

## Beranda `/`

1. Letakkan tulisan NAVA STUDY di belakang potret mahasiswa, pengantar di kiri bawah, dan **Pilih mata kuliah** di kanan. Di ponsel, letakkan pengantar dan tombol sebelum foto.
2. Tampilkan Manajemen Kuantitatif, Manajemen Keuangan, Statistika Bisnis, Akuntansi Biaya, dan Analisis Laporan Keuangan. Di desktop tinggi, jalur aktif mengikuti gulir atau pilihan pengguna. Pada layar kecil, gunakan kartu geser.
3. Bandingkan kelas privat dan kelompok melalui dua kartu tiket. Kelompok umumnya berisi 4–10 mahasiswa.
4. Jelaskan rangkuman, latihan soal, rekaman video dan pembahasan soal ujian sesuai program.
5. Jelaskan asal lima tutor S1 Manajemen UNAIR, seleksi administrasi, microteaching dan penugasan sesuai bidang. Foto pembelajaran hanya ilustrasi. Tampilkan profil pribadi dan testimoni setelah tersedia materi beserta izin publikasi.
6. Ceritakan awal NAVA pada 2023 dan tautkan ke halaman Tentang NAVA.
7. Tampilkan FAQ dengan satu jawaban terbuka pada satu waktu.
8. Tutup dengan cara mendaftar, informasi 3–4 pertemuan per mata kuliah serta durasi 90–120 menit per sesi. Jelaskan bahwa durasi mengikuti kesepakatan program.

## Paket belajar `/courses` dan Tentang NAVA `/about`

**Paket belajar** menampilkan kelas tatap muka di Surabaya. Parameter `mata_kuliah` dari beranda mengisi kolom pencarian. Gunakan gambar mata kuliah dari backend untuk sampul setiap paket dan pertahankan urutan katalog. Dialog detail memuat nama paket, jadwal WIB, dan biaya peserta. Jika paket belum tersedia, tampilkan keadaan kosong dan cara kembali ke semua mata kuliah. Arahkan pertanyaan kelas daring ke admin.

**Tentang NAVA** menjelaskan Nurturing Academic Value & Ability, perkembangan sejak 2023, nilai belajar, tim tutor dan rencana perluasan. Sertakan sumber rekap internal NAVA serta konteks periode untuk angka layanan dan pemesanan ulang. Bedakan layanan saat ini dari rencana ekspansi.

## Produk Digital `/digital-products`

Gunakan navigasi, akses akun dan footer beranda. Gunakan palet ungu dan lavender beranda, termasuk menu ringkas di bawah 1200 px. Susun enam tiket per halaman dalam tiga kolom di desktop, dua di tablet dan satu di ponsel. Ambil harga, format dan sampul publik dari katalog. Jika sampul tidak tersedia, gunakan ikon format.

Gunakan dropdown Jenis Produk untuk menyaring katalog. PDF dengan frasa “kumpulan soal”, “bank soal” atau “latihan soal” pada judul masuk kategori Kumpulan Soal. PDF lain masuk Modul PDF. Jangan menampilkan jumlah halaman, ukuran materi atau durasi tanpa data sumber. Dialog detail menjelaskan akses melalui undangan tanpa menampilkan tautan Drive.

Tombol **Beli Sekarang** di kanan bawah dialog membuka pembayaran produk. Gunakan tata letak pembayaran kelas tanpa jumlah pelajar dan jadwal. Tampilkan email penerima undangan Drive di ringkasan.

## Gerak dan aksesibilitas

Gunakan animasi masuk singkat saat konten terlihat. Pita bergerak mendatar dan berhenti saat disorot. Hormati `prefers-reduced-motion` dengan mematikan animasi, menampilkan statistik akhir dan menyediakan pemilihan jalur manual. Pastikan navigasi keyboard, fokus terlihat, label eksplisit, teks alternatif, status pilihan dan kontras 4,5:1 untuk teks normal. Sisakan ruang header di atas tujuan tautan bagian.

## Ketentuan perjalanan pelajar NAVA

Bagian berikut mengatur fitur transaksi yang direncanakan dalam [spesifikasi halaman](../PAGE-SPECIFICATION.md) dan [aturan komponen](../COMPONENT-RULES.md). Gunakan katalog aplikasi untuk harga dan ketersediaan paket.

Untuk transaksi gunakan teks `#281B30`, batas kontrol `#897590`, status berhasil `#176341`, tertunda `#774600` dan gagal `#A51D39` pada putih. Sertakan ikon dan label. Gunakan WIB dan rupiah dengan pemisah ribuan Indonesia.

### Memilih paket

Tampilkan nama mata kuliah, kelas, tanggal terdekat, jumlah pertemuan, dan harga dasar beserta jumlah peserta yang sudah termasuk. Pada detail, urutkan seluruh sesi menurut tanggal. Setiap sesi menampilkan jam WIB, tutor, dan lokasi. Paket terjual menampilkan **Sudah terjual** dan **Lihat paket lain**.

Di desktop, tempatkan rincian harga di samping daftar sesi. Di ponsel, letakkan jumlah peserta tepat sebelum rincian. Perbarui total saat jumlah berubah dan umumkan nilainya melalui `aria-live="polite"`.

| Contoh paket Statistika Bisnis |         Nominal |
| ------------------------------ | --------------: |
| Harga dasar untuk 9 peserta    |       Rp900.000 |
| 2 peserta tambahan × Rp100.000 |       Rp200.000 |
| **Total untuk 11 peserta**     | **Rp1.100.000** |

Harga dan jumlah peserta mengikuti paket yang dipilih. Contoh ini hanya menunjukkan cara menyajikan perhitungan. Minta nama, email, serta WhatsApp pemesan sebelum melanjutkan ke pembayaran.

### Produk digital

Tampilkan sampul, judul, jenis PDF atau video, isi materi, dan harga. Minta email penerima akses Google Drive dan tampilkan kembali sebelum transfer. Setelah pembayaran disetujui, bedakan **Menunggu undangan Drive** dari **Undangan sudah dikirim**. Admin memberikan akses secara manual.

### Transfer dan konfirmasi

1. Pilih satu rekening. Tampilkan bank, nama pemilik, nomor rekening, dan nominal. Sediakan tombol **Salin nomor rekening** dengan umpan balik “Nomor rekening disalin”.
2. Jelaskan cara transfer dan unggah tangkapan layar. Tampilkan nama berkas, pratinjau, **Ganti bukti**, serta **Kirim bukti pembayaran**. Saat mengirim, cegah pengiriman ganda.
3. Setelah bukti diterima, tampilkan **Menunggu verifikasi admin**, nomor pesanan yang dapat disalin, dan langkah berikutnya. Untuk kelas, tautkan **Cek Pesanan**.
4. Setelah kursus lunas, kirim bukti pembayaran PDF lewat email dan petunjuk **Cek Pesanan** lewat email serta WhatsApp. Jika bukti ditolak, tampilkan alasan dan cara menghubungi admin.

Jika rekening tidak tersedia atau paket sudah terjual, hentikan pembukaan checkout baru. Formulir yang dibuka sebelumnya tetap menerima bukti untuk pemeriksaan admin selama identitas rekening sama. Jika identitas berubah, tampilkan “Sudah transfer? Simpan buktinya dan hubungi admin. Jangan transfer lagi.”

### Cek Pesanan `/cek-pesanan`

Tampilkan **Cek Pesanan** di navigasi desktop dan ponsel. Gunakan kolom **Kode Order** dan **Nomor WhatsApp**. Saat pasangan salah, minta pelajar memeriksa keduanya. Tampilkan nama paket dan status pembayaran, termasuk alasan penolakan. Setelah lunas, tampilkan jumlah peserta dan sesi. Tombol **Cek Pesanan Lain** mengakhiri akses.

Tampilkan sesi mendatang paling atas. Dialog **Ajukan Perubahan Jadwal** menampilkan jadwal berlaku, tanggal baru, jam mulai WIB, jam selesai otomatis, dan alasan wajib. Selama menunggu persetujuan, jadwal lama tetap berlaku. Setelah keputusan, tampilkan jadwal terbaru atau alasan penolakan. Tandai perubahan langsung oleh admin beserta waktu sebelumnya.

## Bahasa dan publikasi NAVA

Untuk layanan NAVA gunakan bahasa Indonesia yang ramah, profesional, dan dekat dengan mahasiswa. Sapa pembaca dengan “kamu”. Utamakan tindakan spesifik seperti **Lihat paket**, **Kirim bukti pembayaran**, dan **Ajukan perubahan**. Saat terjadi kesalahan, sebutkan masalah dan cara memperbaikinya.

- Jika menampilkan 400+ kelompok, 3.000+ mahasiswa atau 90% pemesanan ulang, cantumkan sumber rekap internal NAVA dan konteks periodenya. Angka 75 kelompok berlaku untuk Semester Ganjil 2026. Hindari klaim hasil akademik.
- Arahkan **Tanya admin** ke Instagram resmi [@NAVASTUDY.ID](https://www.instagram.com/navastudy.id/). Nomor WhatsApp masih sementara. Aktifkan tautan WhatsApp setelah nomor dikonfirmasi. Email bisnis dan domain juga menunggu konfirmasi.
- Tinjau kembali profil, foto, testimoni, dan informasi kontak bersama NAVA sebelum publikasi. Jangan gunakan data contoh dashboard pada halaman publik.

## Pemeriksaan sebelum rilis

- [ ] Bandingkan ketiga halaman dengan acuan pada 390, 960 dan 1440 px, termasuk navigasi akun, urutan konten, potongan foto, dan tampilan di kedua sisi breakpoint.
- [ ] Uji anchor lintas halaman, geser, pencarian paket, FAQ, menu, dialog dan kondisi gerak terbatas. Pastikan formulir minat tidak mengirim permintaan jaringan.
- [ ] Pastikan hak penggunaan logo, foto dan font sebelum publikasi. Verifikasi semua klaim dan informasi komersial untuk layanan yang akan ditawarkan.

### Pemeriksaan alur transaksi NAVA

- [ ] Uji lebar 360, 768, dan 1280 px serta pembesaran 200%. Pastikan jadwal, total, nomor rekening, dan tombol tetap terbaca tanpa gulir horizontal.
- [ ] Pastikan kontras teks normal minimal 4,5:1 dan kontrol 3:1. Sediakan target sentuh minimal 44 × 44 px, fokus yang terlihat, serta label permanen untuk setiap isian.
- [ ] Uji menu, FAQ, unggahan, dan dialog dengan papan ketik. Escape menutup dialog dan fokus kembali ke pemicu. Hormati `prefers-reduced-motion`.
- [ ] Pastikan status memuat, kosong, gagal, dan selesai dapat dibaca pembaca layar. Pertahankan isian nonsensitif saat gagal. Minta berkas dipilih ulang jika browser mengosongkannya.
- [ ] Uji jumlah peserta di bawah, tepat pada, dan di atas batas harga dasar. Periksa kasus paket terjual, bukti belum diverifikasi, kode salah, usulan tertunda, serta undangan Drive yang belum dikirim.
