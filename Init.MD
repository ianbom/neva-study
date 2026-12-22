# Inisialisasi Neva Study dengan BMAD

Gunakan prompt berikut dari root proyek Neva Study.

> Baca `AGENTS.md`, `Init.MD`, dan `database/neva-study.dbml`. Ikuti batas pekerjaan bagian 2. Mulai dengan discovery pada bagian 3, lalu lanjutkan sampai bagian 12. Gunakan bagian 1 sebagai kebutuhan produk. Tanyakan hanya keputusan penting yang masih terbuka.

## 1. Deskripsi website

**Neva Study** adalah website berbahasa Indonesia untuk memesan kursus privat tatap muka secara berkelompok dan membeli materi digital berupa video atau PDF. Satu pemesan mewakili seluruh kelompok. Admin memverifikasi transfer secara manual, mengatur jadwal mentor, dan memberikan akses materi digital.

### 1.1 Peran dan halaman utama

| Peran | Akses dan pekerjaan |
| --- | --- |
| Pelajar atau pemesan | Tanpa akun. Membuka katalog, melihat detail paket atau produk, memesan, dan mengunggah bukti transfer. Pemesan kursus dapat melihat jadwal dan mengajukan perubahan dengan kode akses. |
| Admin | Satu akun dengan login. Dashboard untuk mengelola mata pelajaran, mentor, paket, pertemuan, produk digital, pesanan, pembayaran, refund, perubahan jadwal, undangan Google Drive, dan riwayat notifikasi. |
| Mentor | Login untuk melihat jadwal mengajarnya sendiri pada paket yang sudah lunas. Akses hanya baca. |

### 1.2 Pemesanan kursus

1. Admin menerbitkan paket berisi satu mata pelajaran, harga, dan rangkaian pertemuan. Tentukan tanggal, jam mulai, jam selesai, serta satu mentor per pertemuan. Mentor boleh berbeda antarpertemuan.
2. Pemesan memilih seluruh rangkaian untuk satu kelompok. Catat nama, email, WhatsApp pemesan, dan jumlah peserta. Jangan meminta identitas teman yang ikut.
3. Tampilkan rincian harga sebelum transfer. Hitung ulang di server dan simpan nama item, komponen harga, serta total pada pesanan agar perubahan katalog tidak mengubah transaksi lama.
4. Setelah pembayaran disetujui, kirim kuitansi dan kode akses pesanan melalui email dan WhatsApp. Kode hanya membuka jadwal dan pengajuan perubahan untuk pesanan tersebut.

Gunakan rumus `base_price + max(0, student_count - included_students) × extra_student_price`. Jumlah peserta minimal satu. Tarif mengikuti masing-masing paket.

**Contoh penerimaan** — Paket Statistika tanggal 22, 23, 24, dan 25 Desember mencakup empat pertemuan. Harga Rp900.000 berlaku untuk 1–9 peserta. Tambahan Rp100.000 per peserta menghasilkan total Rp1.000.000 untuk 10 peserta dan Rp1.200.000 untuk 12 peserta.

### 1.3 Pembayaran manual dan refund

Satu pesanan berisi tepat satu paket kursus atau satu produk digital. Admin mengelola beberapa rekening. Pemesan memilih satu rekening aktif, mentransfer seluruh tagihan lalu mengunggah tangkapan layar bukti transfer. Admin mencocokkan mutasi secara manual tanpa menyimpan nomor referensi bank. Pertahankan identitas rekening yang sudah dipakai saat mengganti rekening. Tidak ada payment gateway.

| Kondisi | Keputusan dan status pesanan |
| --- | --- |
| Bukti telah dikirim | `pending`. Paket tetap bisa dipesan kelompok lain selama belum ada pembayaran yang disetujui. |
| Bukti tidak valid | `rejected`. Simpan alasan penolakan. Pengajuan ulang menggunakan pesanan baru. |
| Transfer valid untuk paket yang tersedia | `paid`. Persetujuan pertama mengunci seluruh rangkaian untuk satu kelompok. |
| Transfer lain terbukti masuk untuk paket yang sudah terjual | `refund_pending`. Admin mengembalikan dana penuh secara manual. |
| Dana sudah dikembalikan | `refunded`. Catat nominal, alasan, waktu, dan bukti transfer balik di `refunds`. |
| Transfer valid untuk produk digital | `paid`. Produk tetap tersedia untuk pembeli lain. |

Dokumentasikan transaksi dan batasan unik MySQL yang menjamin hanya satu pesanan `paid` per paket meskipun dua persetujuan diproses bersamaan. Bedakan bukti yang diunggah dua kali dari dua transfer yang benar-benar diterima.

### 1.4 Perubahan jadwal dan pengingat

- Pemesan memilih satu pertemuan, mengusulkan waktu pengganti, dan memberikan alasan. Jadwal lama tetap berlaku selama permintaan menunggu keputusan atau jika ditolak.
- Admin dapat menyetujui, menolak, atau mengubah jadwal dan mentor secara langsung jika mentor berhalangan. Periksa bentrok waktu mentor sebelum menerapkan perubahan. Simpan riwayat waktu dan mentor lama serta baru di `schedule_changes`. Gunakan `initiated_by_admin` untuk membedakan perubahan langsung dari pengajuan pemesan.
- Jadwalkan pengingat WhatsApp ke pemesan **8 jam sebelum setiap pertemuan**, termasuk jika jatuh pada hari sebelumnya. Jika pembayaran disetujui atau jadwal berubah kurang dari 8 jam sebelum sesi, kirim segera selama sesi belum dimulai.
- Saat perubahan berlaku, beri tahu pemesan, batalkan pengingat lama yang belum terkirim, lalu jadwalkan ulang. Cegah pengiriman ganda. Admin dapat melihat status, penyebab kegagalan, dan mengirim ulang pesan gagal.

### 1.5 Penjualan produk digital

Pembeli memilih video atau PDF, mengisi nama dan email, lalu mengikuti alur transfer manual. WhatsApp opsional. Setelah pembayaran disetujui, admin mengundang email pembeli ke Google Drive secara manual dan mencatat alamat email serta waktu undangan di `drive_invitations`. Tampilkan pesanan digital lunas yang belum memiliki catatan undangan sebagai pekerjaan admin yang masih tertunda. Tautan Drive hanya tersedia bagi admin di aplikasi.

### 1.6 Teknologi, data, dan keamanan

- **Aplikasi** — Laravel 13, Inertia.js 3, React 19, TypeScript, shadcn/ui, dan Tailwind CSS 4. Ikuti versi terpasang dan gunakan kembali komponen proyek.
- **Database** — MySQL sebagai target. Konfigurasi lokal saat penyusunan prompt masih memakai SQLite. Catat perbedaannya dalam discovery. Periksa dukungan versi MySQL untuk indeks berbasis ekspresi dan `CHECK`. Simpan nominal sebagai rupiah bulat dan waktu dalam UTC. Gunakan WIB sebagai asumsi tampilan awal.
- **ERD** — Jadikan [database/neva-study.dbml](database/neva-study.dbml) acuan rancangan untuk ERD Mermaid, kamus data, relasi, enum, dan aturan integritas. Baca catatan setiap tabel dan kolom. Cocokkan dengan migrasi aktual dan tandai selisihnya. Pertahankan batas satu admin tanpa kolom identitas admin pada tiap tindakan.
- **Berkas** — Gunakan Laravel Storage untuk seluruh unggahan. Simpan metadata di `files` dan hubungkan foto profil, gambar katalog, bukti pembayaran, serta bukti refund melalui foreign key. Validasi isi, tipe, dan ukuran berkas. Pisahkan gambar publik dari bukti transfer privat. Materi digital tetap dibagikan melalui Google Drive.
- **Integrasi** — Gunakan Fonnte untuk WhatsApp dan Gmail untuk email. Rencanakan Laravel Scheduler dan antrean pada shared hosting dengan cron setiap menit. Simpan kredensial di konfigurasi lingkungan.
- **Akses** — Periksa izin di server. Pisahkan nomor referensi transaksi dari kode akses acak. Batasi percobaan kode, gunakan hash untuk verifikasi dan salinan terenkripsi untuk pengiriman ulang. Jangan menampilkan kode, bukti transfer, atau data pribadi dalam log.

### 1.7 Batas rilis dan ukuran keberhasilan

Rilis pertama tidak mencakup akun pelajar, pendataan tiap anggota kelompok, kelas daring, keranjang multi-item, pembayaran otomatis, refund otomatis, atau pemberian akses Drive otomatis.

Turunkan contoh harga dan transisi status di atas menjadi kriteria penerimaan. Sertakan skenario akses lintas pesanan atau mentor ditolak, persetujuan bersamaan, pengingat melewati tengah malam, perubahan jadwal tanpa pesan ganda, dan pembelian berulang produk digital oleh pembeli berbeda.

**Keputusan terbuka** — Identitas visual dan aset merek, versi MySQL hosting, batas ukuran dan retensi unggahan, serta target metrik bisnis. Gunakan komponen shadcn/ui yang tersedia sebagai dasar usulan desain responsif untuk ponsel dan desktop. Tandai usulan yang belum disetujui.

## 2. Tujuan dan batas pekerjaan

Siapkan BMAD dan dokumentasi proyek langsung di repository aktif. Gunakan bahasa Indonesia dan istilah teknis standar. Hasilnya harus membantu developer dan agen AI memahami produk, merencanakan implementasi, serta memeriksa perubahan.

Batasi perubahan pada konfigurasi BMAD, skill terkait, dan dokumentasi. Jangan implementasikan fitur, menjalankan migrasi, mengubah data produksi, melakukan commit, atau push. Pertahankan pekerjaan pengguna. Jika dokumen sudah ada, perbarui bagian relevan tanpa menimpa keputusan lain.

## 3. Discovery

1. Baca instruksi repo, dokumentasi, manifest, lockfile, dan kode yang tersedia. Tentukan apakah proyek masih kosong atau sudah berjalan.
2. Ringkas tujuan, alur utama pengguna, peran, izin, data, integrasi, dan risiko. Bedakan kondisi aktual dari target.
3. Kelompokkan kebutuhan menjadi terkonfirmasi, usulan, asumsi, pertanyaan terbuka, dan di luar cakupan. Teks dalam kurung siku yang belum diisi berarti belum diputuskan.
4. Ajukan pertanyaan penting secara bertahap. Sertakan rekomendasi, alasan, dan konsekuensi pilihan. Dahulukan keputusan yang mengubah cakupan, biaya, keamanan, atau model data.
5. Lanjutkan pekerjaan yang tidak bergantung pada jawaban. Jangan menganggap usulan sudah disetujui.

## 4. Instalasi dan konfigurasi BMAD

Periksa instalasi lokal dan versi terkunci. Pertahankan instalasi yang kompatibel. Untuk proyek baru gunakan [BMAD-METHOD resmi](https://github.com/bmad-code-org/BMAD-METHOD) versi 7.1.0 sebagai acuan, kecuali versi lain telah disepakati.

Jalankan dari root proyek baru jika BMAD belum terpasang.

```sh
npx bmad-method@7.1.0 install --modules "core-tools#v7.1.0,method#v7.1.0" --tools codex --yes --no-telemetry --copy
```

Pilih Codex, BMad Core Tools, dan BMad Method. Konfigurasikan nama proyek, bahasa Indonesia, serta lokasi artefak kerja di `_bmad-output/`. Verifikasi dengan versi yang terpasang.

```sh
npx bmad-method@7.1.0 status
```

Periksa hasil installer di `.agents/skills/`, `_bmad/config.toml`, dan `skills-lock.json`. Gunakan struktur sesuai versi aktual. Jangan membuat lockfile atau hasil instalasi tiruan. Jika instalasi terhambat, catat penyebab dan lanjutkan dokumentasi yang bisa dikerjakan.

## 5. Struktur dokumentasi

Gunakan struktur berikut sebagai acuan. Buat hanya dokumen yang relevan. Contohnya, buat desain admin jika ada panel admin. Catat bagian yang dilewati beserta alasannya.

```text
project/
├── AGENTS.md
├── README.md
├── CONTRIBUTING.md
├── SECURITY.md
├── CHANGELOG.md
├── prd.md
├── design.md
├── skills-lock.json
├── .agents/skills/
├── _bmad/
│   └── config.toml
├── _bmad-output/
└── docs/
    ├── README.md
    ├── architecture.md
    ├── product/
    │   ├── BUSINESS-RULES.md
    │   ├── USER-ROLES.md
    │   └── FEATURE-LIST.md
    ├── architecture/
    │   ├── SYSTEM-FLOW.md
    │   ├── PROJECT-STRUCTURE.md
    │   └── ADR/
    ├── database/
    │   ├── ERD.md
    │   ├── DATA-DICTIONARY.md
    │   └── DATABASE-RULES.md
    ├── engineering/
    │   ├── BACKEND-RULES.md
    │   ├── FRONTEND-RULES.md
    │   ├── CODING-STANDARDS.md
    │   └── TESTING-RULES.md
    ├── security/
    │   ├── AUTHENTICATION.md
    │   ├── AUTHORIZATION.md
    │   └── SECURITY-RULES.md
    ├── ui-ux/
    │   ├── DESIGN-SYSTEM.md
    │   ├── PAGE-SPECIFICATION.md
    │   ├── COMPONENT-RULES.md
    │   └── admin/
    │       └── DESIGN.md
    ├── api/
    │   ├── API-SPECIFICATION.md
    │   └── INTEGRATIONS.md
    └── deployment/
        ├── ENVIRONMENT.md
        └── DEPLOYMENT.md
```

## 6. Isi minimum tiap dokumen


| Dokumen atau area      | Isi yang diperlukan                                                                                                                                                                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `README.md`            | Tujuan, fitur, stack, prasyarat, instalasi, environment, database, development, testing, build, struktur proyek, tautan dokumentasi dan BMAD. Cantumkan hanya perintah yang didukung proyek.                                                                        |
| `docs/README.md`       | Indeks dokumen menurut tugas dengan tautan relatif dan ringkasan fungsi tiap dokumen.                                                                                                                                                                               |
| `prd.md`               | Masalah, visi, tujuan bisnis, persona, perjalanan pengguna, kebutuhan fungsional dan nonfungsional, prioritas MVP, batas cakupan, metrik, risiko, dependensi, dan roadmap. Beri ID unik, user story, dan kriteria penerimaan yang dapat diuji untuk tiap kebutuhan. |
| `docs/product/`        | Daftar fitur dan ID kebutuhan terkait, matriks peran dan izin, aturan bisnis, validasi, transisi status, pengecualian, serta kondisi gagal.                                                                                                                         |
| `docs/architecture.md` | Arsitektur, tanggung jawab modul, siklus request, aliran data, penanganan error, integrasi, cache dan antrean jika relevan.                                                                                                                                         |
| `docs/architecture/`   | Alur sistem dengan Mermaid, struktur direktori, serta ADR untuk keputusan penting beserta alternatif dan konsekuensinya.                                                                                                                                            |
| `docs/database/`       | ERD Mermaid, relasi, tabel, kolom, tipe, nullability, default, kunci, indeks, constraint, integritas, transaksi, migrasi, dan retensi.                                                                                                                              |
| `design.md`            | Arah visual, identitas merek, hierarki informasi, prinsip interaksi, dan referensi yang disetujui.                                                                                                                                                                  |
| `docs/ui-ux/`          | Warna, tipografi, jarak, grid, komponen, aksesibilitas, navigasi keyboard, perilaku responsif dan spesifikasi halaman. Sertakan kondisi memuat, kosong, gagal, dan berhasil. Pisahkan desain admin jika diperlukan.                                                 |
| `docs/engineering/`    | Konvensi backend dan frontend, penamaan, pembagian tanggung jawab, validasi, state, tipe, dependensi, performa, strategi pengujian dan perintah verifikasi.                                                                                                         |
| `docs/security/`       | Autentikasi, sesi, kata sandi, otorisasi server, kepemilikan data, validasi input, CSRF, XSS, SQL injection, pembatasan request, unggahan, API, rahasia, privasi, audit dan pengujian sesuai risiko OWASP.                                                          |
| `SECURITY.md`          | Cakupan kebijakan dan prosedur pelaporan kerentanan secara privat. Tandai kanal yang belum disepakati. Jangan mengarang alamat kontak.                                                                                                                              |
| `CONTRIBUTING.md`      | Alur kontribusi, branch, commit, pull request, checklist review, pengujian, dokumentasi dan Definition of Done.                                                                                                                                                     |
| `CHANGELOG.md`         | Gunakan Keep a Changelog dengan bagian Unreleased dan kategori Added, Changed, Deprecated, Removed, Fixed, Security sesuai kebutuhan. Catat tanggal, area, perubahan, alasan dan hasil verifikasi.                                                                  |
| `docs/api/`            | Endpoint, metode HTTP, skema request dan response, autentikasi, izin, error dan kontrak integrasi pihak ketiga.                                                                                                                                                     |
| `docs/deployment/`     | Nama variabel environment tanpa nilai rahasia, prosedur deployment, pemeriksaan layanan, backup, pemulihan dan rollback.                                                                                                                                            |


## 7. Kepemilikan aturan

Gunakan satu dokumen utama untuk setiap keputusan sesuai tabel bagian 6. Dokumen lain cukup menautkan aturan terkait. Simpan artefak kerja BMAD di `_bmad-output/`. Setelah keputusan disepakati, perbarui dokumen utama dan tautkan ID kebutuhan yang sesuai.

Jika dua sumber bertentangan, catat kedua rujukan, dampak, dan keputusan yang dibutuhkan. Jangan menetapkan salah satunya sebagai aturan final tanpa dasar.

## 8. Panduan agen dalam AGENTS.md

Gunakan `$bmad-project-context` untuk membuat atau memperbarui panduan ringkas. Cantumkan identitas proyek, stack dan versi, entrypoint, struktur direktori, batas implementasi, perintah yang tersedia, cara menggunakan BMAD, dan Definition of Done.

Buat tabel dengan tautan relatif ke file yang benar-benar ada. Gunakan pemetaan berikut.


| Tugas           | Referensi                                                   |
| --------------- | ----------------------------------------------------------- |
| Fitur           | PRD, aturan bisnis, arsitektur                              |
| Database        | ERD, kamus data, aturan database                            |
| Backend         | Arsitektur, aturan backend, standar kode                    |
| Frontend dan UI | Desain, sistem desain, spesifikasi halaman, aturan frontend |
| Akun dan izin   | Autentikasi, otorisasi, matriks peran, aturan keamanan      |
| API             | Spesifikasi API, integrasi, keamanan                        |
| Pengujian       | Aturan testing, kriteria penerimaan                         |
| Deployment      | Environment, deployment, keamanan                           |


Masukkan aturan kerja berikut untuk sesi pengembangan berikutnya.

1. Sebelum mengubah kode, baca acuan terkait, periksa implementasi, nyatakan asumsi penting, tentukan dampak dan kriteria keberhasilan.
2. Pilih solusi paling sederhana yang memenuhi kebutuhan. Utamakan fasilitas framework dan komponen yang tersedia. Batasi perubahan pada tugas. Pertahankan validasi, keamanan, aksesibilitas, dan pekerjaan pengguna.
3. Jangan menambah dependensi tanpa kebutuhan jelas. Minta izin sebelum tindakan destruktif, perubahan produksi, commit, atau push jika belum diotorisasi.
4. Sesudah perubahan, uji alur normal dan kondisi gagal. Jalankan lint, pemeriksaan tipe, serta tes yang relevan jika tersedia. Periksa diff dan tautan.
5. Perbarui dokumen pemilik aturan yang berubah dan catat perubahan di Unreleased. Laporkan pemeriksaan yang lulus, gagal, dan belum dijalankan.

## 9. Pemilihan skill

Panggil `$bmad` untuk memeriksa workflow yang tersedia. Pilih skill sesuai tugas dan ikuti ketentuan sesi setiap skill.


| Kebutuhan                                      | Skill                                                            |
| ---------------------------------------------- | ---------------------------------------------------------------- |
| Discovery dan riset repo                       | `$bmad-agent-analyst`, `$bmad-brainstorming`, `$bmad-deep-recon` |
| PRD dan prioritas                              | `$bmad-agent-pm`                                                 |
| Arsitektur dan data                            | `$bmad-agent-architect`                                          |
| Desain dan pengalaman pengguna                 | `$bmad-agent-ux-designer`                                        |
| Backlog dan user story                         | `$bmad-agent-po`                                                 |
| Panduan agen                                   | `$bmad-project-context`                                          |
| Review dokumen                                 | `$bmad-review`                                                   |
| Implementasi pada sesi berikutnya              | `$bmad-build`                                                    |
| Review kode dan pengujian setelah implementasi | `$bmad-code-review`, `$bmad-qa-generate-e2e-tests`               |
| Evaluasi setelah epic selesai                  | `$bmad-retrospective`                                            |


Jika tersedia dan relevan, gunakan `$documentation-and-adrs`, `$security-and-hardening`, `$api-and-interface-design`, `$domain-modeling`, `$code-review-and-quality`, atau skill framework proyek. Jangan menganggap skill tambahan terpasang bersama BMAD.

## 10. Standar kualitas

Gunakan contoh spesifik proyek, tautan Markdown relatif, tabel untuk pemetaan, dan Mermaid untuk alur kompleks. Hindari konten generik dan placeholder tanpa penjelasan pada dokumen hasil.

Tandai status kebutuhan sebagai **Menunggu keputusan**, **Direncanakan**, **Diimplementasikan**, atau **Terverifikasi**. Cantumkan bukti kode untuk implementasi dan hasil pemeriksaan untuk verifikasi. Pada proyek kosong, pisahkan rancangan dari kondisi aktual.

## 11. Urutan pengerjaan dan pemeriksaan

1. **Discovery** — Konfirmasi pemahaman produk dan daftar keputusan terbuka.
2. **BMAD** — Periksa status kedua modul, konfigurasi, versi dan tujuan keluaran.
3. **Produk** — Cocokkan fitur MVP dengan ID kebutuhan, aturan bisnis, peran dan kriteria penerimaan.
4. **Arsitektur** — Telusuri alur utama dari pengguna hingga penyimpanan data. Cocokkan ERD dengan kamus data.
5. **UI/UX** — Cocokkan halaman, izin, interaksi dan kondisi gagal dengan alur pengguna.
6. **Engineering dan keamanan** — Periksa cakupan validasi, kontrol akses, penanganan error, serta rencana pengujian.
7. **Dokumen repository** — Periksa README, indeks, kontribusi, keamanan dan changelog terhadap kondisi repo.
8. **Konteks proyek** — Pastikan AGENTS.md menunjuk ke dokumen yang benar untuk setiap jenis tugas.
9. **Review akhir** — Periksa tautan lokal, konsistensi istilah dan keputusan, file yang berubah, serta kemungkinan kredensial tersalin.

## 12. Kriteria selesai dan laporan

Pastikan konfigurasi BMAD terverifikasi, semua dokumen relevan tersimpan, tautan internal valid, keputusan terbuka ditandai, dan perubahan tercatat di Unreleased. Pastikan tidak ada fitur aplikasi yang ikut diimplementasikan.

Laporkan struktur file yang dibuat atau diperbarui, skill yang benar-benar digunakan, status BMAD, keputusan utama, pertanyaan tersisa, hasil pemeriksaan, serta rekomendasi implementasi pertama. Jika ada hambatan, sebutkan bagian yang belum selesai dan penyebabnya.

Mulai dari bagian 3 setelah membaca deskripsi dan batas pekerjaan. Akhiri sesi inisialisasi setelah laporan.

---

## Prompt terpisah untuk sesi lanjutan

Gunakan satu prompt sesuai kebutuhan setelah inisialisasi selesai.

### Memulai sesi

```text
$bmad
Baca AGENTS.md dan periksa status proyek. Baca dokumentasi yang
relevan untuk tugas berikut. Ikuti Definition of Done proyek.

Tugas saya adalah [jelaskan tugas].
```

### Menambahkan fitur

```text
Saya ingin menambahkan [nama dan deskripsi fitur].
Analisis dampaknya terhadap PRD, aturan bisnis, database,
arsitektur, UI/UX, dan keamanan. Gunakan workflow BMAD yang
relevan. Perbarui dokumen terkait dan kriteria penerimaan
sebelum implementasi.
```

### Audit proyek

```text
$bmad-review
Bandingkan implementasi dengan AGENTS.md, prd.md, design.md,
dan docs/. Laporkan penyimpangan, dokumen kedaluwarsa,
kontradiksi, dan kebutuhan yang belum diimplementasikan.
Urutkan menurut prioritas dan sertakan bukti lokasi file.
Jangan mengubah kode.
```

