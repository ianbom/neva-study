# Changelog

Catatan mengikuti Keep a Changelog. Tanggal menggunakan format tahun-bulan-hari.

## Unreleased

### Added

- 2026-12-23 — Pembelian PDF dan video dari katalog dengan bukti transfer, verifikasi admin dan status undangan Google Drive.

- 2026-12-23 — Pratinjau lokal bukti pembayaran di `/invoice/preview` untuk kelas dan produk digital.

- 2026-12-23 — Tombol Pesan Kelas membuka pembayaran manual tanpa login. Formulir menghitung biaya kelompok, menerima bukti transfer privat, dan menampilkan nomor pesanan untuk verifikasi admin.

- 2026-12-23 — Template HTML NAVA Study untuk bukti pembayaran kelas serta produk digital, dengan tampilan ponsel dan cetak A4.

- 2026-12-23 — Katalog publik `/digital-products` menampilkan produk aktif, pencarian, filter jenis melalui dropdown tanpa tab, enam produk per halaman serta dialog detail tanpa tautan Drive privat.

- 2026-12-22 — Beranda, Courses dan About mengikuti Coursiva dengan palet NAVA Study, navigasi akun, katalog interaktif serta dialog kontak demo tanpa pengiriman pesan.

- 2026-12-22 — Sidebar Neva Study dan 13 daftar admin dengan modal master data, formulir paket dan produk, kalender, detail pesanan serta riwayat pelajar. Perubahan data hanya berlaku di tab browser.

- 2026-12-22 — Konfigurasi BMAD Core Tools dan Method 7.1.0 untuk Codex. Pemeriksaan status menemukan 11 skill Core Tools dan 13 skill Method.
- 2026-12-22 — PRD, desain awal, pedoman teknis, operasional dan kontribusi untuk menyelaraskan persiapan MVP. Parser Mermaid menerima ERD dan kedua alur sistem.

### Changed

- 2026-12-23 — `/digital-products` mengikuti tata letak, navigasi responsif, dan palet ungu beranda.

- 2026-12-23 — Sampul paket belajar di katalog dan dashboard mengikuti gambar mata pelajaran. Kolom `course_packages.image_file_id` dihapus dari migrasi awal.

- 2026-12-23 — `/courses` memakai navigasi, lebar konten, dan footer yang sama dengan beranda. Katalog menampilkan lima tiket per halaman dengan gambar dari backend dan pencarian nama paket atau mata kuliah. Dialog detail menampilkan nama paket, jadwal WIB dan biaya peserta.

- 2026-12-23 — Beranda, katalog dan halaman Tentang NAVA memakai materi profil NAVA Study. Pilihan mata kuliah di beranda membuka katalog sesuai mata kuliah. Kontak publik mengarah ke @NAVASTUDY.ID.

- 2026-12-23 — Katalog publik `/courses` menampilkan paket belajar dari basis data dengan jadwal WIB dan rincian biaya peserta. Dialog kontak demo memakai daftar paket yang sama.

- 2026-12-23 — Enam halaman autentikasi staf mengikuti shadcn/ui login-02. Formulir dan gambar berdampingan di desktop. Di ponsel, formulir tampil dalam satu kolom.

- 2026-12-22 — Dashboard dan layout pengaturan mengikuti [OrbynAdmin](docs/ui-ux/admin/DESIGN.md) dengan data contoh, navigasi lokal, tema tersimpan dan grafik Recharts. Pemeriksaan mencakup build, TypeScript, akses dashboard Laravel dan perbandingan visual di Chrome.
- 2026-12-22 — Rancangan data menghubungkan setiap pesanan dengan rekening yang dipilih. DBML tervalidasi dengan 12 tabel dan 21 relasi. Pemeriksaan SQLite sementara mencakup harga, pembatasan satu admin dan satu pesanan kursus lunas. Migrasi dan perilaku MySQL belum diuji.
- 2026-12-22 — Prompt inisialisasi dan panduan agen lokal mengikuti keputusan shared hosting, Fonnte, Gmail dan pemeriksaan mutasi manual.
