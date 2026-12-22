# NAVA Study | Panduan desain halaman pelajar

Tiga halaman publik mengikuti [beranda Coursiva](https://coursiva.framer.website/), [Courses](https://coursiva.framer.website/courses) dan [About](https://coursiva.framer.website/about). Pertahankan logo, teks Inggris, foto, harga dolar dan susunan visual Coursiva dalam pratinjau. Gunakan palet [NAVA Study](../../NAVA_Study_Company_Profile_Website_Brief_Updated.md) dan akses akun aplikasi pada header. [Dashboard admin](../admin/DESIGN.md) memakai panduan terpisah.

## Warna dan tipografi

Batasi tema pada `.student` dan dialog `.student-contact`. Tampilan publik tetap terang ketika tema akun gelap. Pertahankan warna fotografi.

| Token                | HEX       | Pemakaian                                                                |
| -------------------- | --------- | ------------------------------------------------------------------------ |
| `--student-primary`  | `#4B146C` | Teks utama, tombol, latar Learning Paths, Mentors, hero About dan footer |
| `--student-gold`     | `#E5B135` | Indikator jalur, penanda pilihan, hover tombol dan aksen di atas ungu    |
| `--student-lavender` | `#F4E8FC` | Header, hero terang, bagian tiket, panel ajakan dan judul di atas ungu   |
| `--student-surface`  | `#FFFFFF` | Bidang baca, foto, kontrol dan isi di atas ungu                          |
| `--student-muted`    | `#62566B` | Keterangan sekunder di atas putih                                        |

Gunakan Big Shoulders 900 untuk wordmark dan judul utama berhuruf kapital, 800 untuk nama, angka dan subjudul. Gunakan Geist untuk paragraf dan tombol, Inter 500 untuk metadata dalam kurung siku, Geist Mono 500 untuk pita mata pelajaran. Font tersimpan di `resources/fonts`. Foto ada di `public/coursiva`. Pertahankan potongan foto dengan `object-fit: cover`, kecuali potret transparan beranda yang harus terlihat utuh sampai batas pita.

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

- Header melekat di atas. Logo cincin dan titik bertaut ke beranda. Urutan navigasi adalah About, Paths, Courses, Mentors, Pricing. Posisi Start learning diisi **Log in** dan **Register** untuk tamu atau **Dashboard** setelah masuk. Di bawah 1200 px, pindahkan navigasi dan akses akun ke menu yang dibuka dengan tombol 44 px.
- Tombol utama setinggi 52 px memiliki sel teks dan sel panah diagonal terpisah. Saat disorot, latar berubah emas dengan teks ungu. Di bidang gelap, tombol awal berwarna lavender.
- Kartu kursus berbentuk tiket. Bagian utama memuat gambar 84 px, kategori, judul, mentor, format, durasi dan level. Sobekan bergaris putus-putus memisahkan tanggal, kuota dan harga. Pada tablet dan ponsel, letakkan potongan tiket di bawah.
- Footer ungu memuat identitas Coursiva, Learn, Company, Follow, wordmark besar, hak cipta, Privacy dan Terms. Detail kursus, Privacy dan Terms membuka situs Coursiva asli. Tautan email menggunakan aplikasi email pengunjung.
- Contact dan Talk to an advisor membuka dialog demo lokal. Full name dan Email wajib valid. Course dan Message opsional. Tampilkan pemberitahuan sebelum dan sesudah pengiriman bahwa pesan tidak dikirim atau disimpan. Escape menutup dialog dan mengembalikan fokus.

## Beranda `/`

1. **Hero** setinggi 820 px di desktop. Letakkan metadata di dua sudut atas dan COURSIVA di belakang potret mahasiswa 460 px. Susun headline di kiri bawah serta pengantar dan Find your path di kanan bawah. Di tablet, pindahkan teks ke kiri dan foto ke kanan. Di ponsel, urutkan wordmark, headline, pengantar, tombol, potret 300 px dan pita berjalan.
2. **Learning Paths** menampilkan lima jalur. Pada desktop tinggi, panel menetap saat gulir memilih jalur beserta foto, deskripsi mentor, kemajuan dan tautan kategori. Sediakan tombol pemilihan langsung. Pada layar pendek gunakan panel statis, di bawah 1200 px gunakan kartu geser.
3. **Starting soon** menampilkan empat tiket dalam dua kolom atau satu kolom di ponsel. See all courses menuju katalog.
4. **How it works** memuat empat langkah bergambar. Di ponsel letakkan foto di atas teks.
5. **Mentors** menampilkan lima potret. Turunkan kartu genap 72 px pada desktop. Pada layar kecil gunakan daftar geser mendatar.
6. **Student stories** menampilkan satu foto dan kutipan aktif. Empat tombol mengganti cerita.
7. **Pricing** memuat Single course, Full path dan Teams. Tonjolkan paket tengah dengan latar ungu. Tumpuk ketiganya di bawah 1200 px.
8. **FAQ** menampilkan enam pertanyaan. Buka pertanyaan pertama saat dimuat dan paling banyak satu jawaban berikutnya.
9. **Start learning** menutup halaman dengan judul besar, tombol, orbit dan tiket angkatan berisi tanggal serta indikator kursi.

## Courses `/courses` dan About `/about`

**Courses** memakai hero lavender dan navigasi menuju `#design`, `#development`, `#data-ai`, `#marketing`, dan `#product`. Tampilkan pengantar di kiri dan tiket di kanan, lalu susun vertikal di tablet serta ponsel. Enam kursus tersebar di lima kategori. Data & AI memiliki dua tiket. Akhiri dengan ajakan konsultasi.

**About** memakai hero ungu dengan judul dan pengantar, pita foto lebar dan tegak bergantian, serta empat angka statistik. Lanjutkan dengan linimasa 2019–2026, tiga prinsip di bidang lavender, lima mentor dan Browse courses. Linimasa menggunakan empat, dua, lalu satu kolom sesuai ukuran perangkat.

## Gerak dan aksesibilitas

Gunakan animasi masuk singkat saat konten terlihat. Pita bergerak mendatar dan berhenti saat disorot. Hormati `prefers-reduced-motion` dengan mematikan animasi, menampilkan statistik akhir dan menyediakan pemilihan jalur manual. Pastikan navigasi keyboard, fokus terlihat, label eksplisit, teks alternatif, status pilihan dan kontras 4,5:1 untuk teks normal. Sisakan ruang header di atas tujuan tautan bagian.

## Ketentuan perjalanan pelajar NAVA

Bagian berikut mengatur fitur transaksi yang direncanakan dalam [spesifikasi halaman](../PAGE-SPECIFICATION.md) dan [aturan komponen](../COMPONENT-RULES.md). Data demo Coursiva tidak menentukan harga, ketersediaan, kebijakan pengembalian dana atau akses belajar NAVA.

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
3. Setelah bukti diterima, tampilkan **Menunggu verifikasi admin**, nomor pesanan yang dapat disalin, dan langkah berikutnya. Nomor pesanan hanya untuk referensi.
4. Setelah kursus lunas, arahkan pelajar untuk memeriksa bukti pembayaran dan kode akses jadwal melalui email serta WhatsApp. Jika bukti ditolak, tampilkan alasan dan cara menghubungi admin.

Jika rekening tidak tersedia atau paket terjual saat proses berlangsung, hentikan instruksi transfer. Untuk pelajar yang sudah mentransfer, tampilkan “Sudah transfer? Simpan buktinya dan hubungi admin. Jangan transfer lagi.”

### Cek dan ubah jadwal

Gunakan satu kolom **Kode akses** yang mendukung tempel dan tombol **Cek jadwal**. Untuk kode salah, tampilkan “Kode belum bisa digunakan. Periksa kembali kode dari email atau WhatsApp.” Hindari menampilkan data pemesan sebelum kode diterima.

Tampilkan sesi berikutnya paling atas. Dari **Ajukan perubahan**, pelajar memilih sesi dan memasukkan tanggal, jam, serta alasan. Tampilkan jadwal berlaku dan usulan secara berdampingan di desktop atau berurutan di ponsel. Selama menunggu persetujuan, jadwal lama tetap berlaku. Setelah keputusan, tunjukkan jadwal terbaru atau alasan penolakan. Tandai perubahan langsung oleh admin beserta waktu sebelumnya.

## Bahasa dan publikasi NAVA

Untuk layanan NAVA gunakan bahasa Indonesia yang ramah, profesional, dan dekat dengan mahasiswa. Sapa pembaca dengan “kamu”. Utamakan tindakan spesifik seperti **Lihat paket**, **Kirim bukti pembayaran**, dan **Ajukan perubahan**. Saat terjadi kesalahan, sebutkan masalah dan cara memperbaikinya.

- Jika menampilkan 400+ kelompok, 3.000+ mahasiswa atau 90% pemesanan ulang, cantumkan sumber rekap internal NAVA dan konteks periodenya. Angka 75 kelompok berlaku untuk Semester Ganjil 2026. Hindari klaim hasil akademik.
- Gunakan [@NAVASTUDY.ID](https://www.instagram.com/navastudy.id/) sesuai brief. Nomor WhatsApp masih sementara. Aktifkan tombol **Tanya admin** dan tautan WhatsApp setelah nomor dikonfirmasi. Selama menunggu, arahkan ke formulir minat. Email bisnis dan domain juga menunggu konfirmasi.
- Tinjau kembali profil, foto, testimoni, dan informasi kontak bersama NAVA sebelum publikasi. Jangan gunakan data contoh dashboard pada halaman publik.

## Pemeriksaan sebelum rilis

- [ ] Bandingkan ketiga halaman dengan acuan pada 390, 960 dan 1440 px, termasuk navigasi akun, urutan konten, potongan foto, dan tampilan di kedua sisi breakpoint.
- [ ] Uji anchor lintas halaman, geser, tombol cerita, FAQ, menu, dialog dan kondisi gerak terbatas. Pastikan formulir demo tidak mengirim permintaan jaringan.
- [ ] Pastikan hak penggunaan logo, foto, font dan materi Coursiva sebelum publikasi. Verifikasi semua klaim dan informasi komersial untuk layanan yang akan ditawarkan.

### Pemeriksaan alur transaksi NAVA

- [ ] Uji lebar 360, 768, dan 1280 px serta pembesaran 200%. Pastikan jadwal, total, nomor rekening, dan tombol tetap terbaca tanpa gulir horizontal.
- [ ] Pastikan kontras teks normal minimal 4,5:1 dan kontrol 3:1. Sediakan target sentuh minimal 44 × 44 px, fokus yang terlihat, serta label permanen untuk setiap isian.
- [ ] Uji menu, FAQ, unggahan, dan dialog dengan papan ketik. Escape menutup dialog dan fokus kembali ke pemicu. Hormati `prefers-reduced-motion`.
- [ ] Pastikan status memuat, kosong, gagal, dan selesai dapat dibaca pembaca layar. Pertahankan isian nonsensitif saat gagal. Minta berkas dipilih ulang jika browser mengosongkannya.
- [ ] Uji jumlah peserta di bawah, tepat pada, dan di atas batas harga dasar. Periksa kasus paket terjual, bukti belum diverifikasi, kode salah, usulan tertunda, serta undangan Drive yang belum dikirim.
