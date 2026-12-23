---
title: Katalog Paket Belajar
type: feature
created: '2026-12-23'
status: built
review: quick
review_source: pinned
lenses_ran: [quick]
baseline_revision: '6ec476bc36b4140ff1571d537bab8ed84639acc4'
route: full
route_source: auto
risk: medium
context:
    [
        design.md,
        docs/ui-ux/DESIGN-SYSTEM.md,
        docs/engineering/FRONTEND-RULES.md,
        docs/engineering/BACKEND-RULES.md,
    ]
---

<frozen-after-approval>

## Intent

Ganti daftar kursus demo Coursiva di /courses dengan grid kartu paket belajar MySQL sesuai rencana yang disetujui. Katalog publik berbahasa Indonesia, tema ungu emas halaman pelajar. Hanya paket tersedia yang belum mulai. Kartu informatif tanpa klik, tombol, tautan, modal atau efek interaktif.

## Boundaries & Constraints

Jangan mengubah perilaku halaman lain, beranda, About, admin, pembayaran, skema, seeder atau dependensi. Jangan mengubah database lokal. Tidak perlu perubahan merek header/footer global. Tanpa commit, push atau pengiriman pesan. Jangan membuat dokumentasi baru. Jangan ubah berkas rencana ini.

## Acceptance Criteria

- Saat tamu mengakses GET /courses, tampilkan paket aktif dengan mapel aktif, memiliki minimal satu sesi, seluruh sesi mulai setelah sekarang, tanpa paidOrder. Pending tetap tersedia. Urutkan sesi dan paket menurut tanggal pertama terdekat. Tujuh paket tersedia pada MySQL lokal saat perencanaan.
- Saat katalog tampil, hero Paket Belajar dan deskripsi Indonesia ringkas, filter shadcn/ui Select Semua Mata Pelajaran dari data backend. Tampilkan keadaan kosong, serta reset bila filter tanpa hasil. Pilihan kursus pada dialog kontak termasuk footer halaman ini berasal dari paket yang sama, sekalipun kosong. Kontak tetap demo.
- Saat lebar 360/768/1280 px tampil 1/2/3 kolom. Kartu putih rapi dengan aksen lavender, teks ungu, detail emas, harga sejajar bawah, gambar publik 2:1 dan fallback, badge mata pelajaran, nama paket, deskripsi, mentor, jumlah dan seluruh tanggal jam pertemuan WIB, harga rupiah, peserta termasuk serta biaya tambahan per peserta. Jaga keterbacaan judul panjang, foto rusak, aksesibilitas.
- Saat props diperiksa hanya nama mentor yang publik, tanpa notes, kontak, pesanan, berkas privat atau URL admin.

</frozen-after-approval>

## Code Map

- routes/web.php pertahankan nama courses. Gunakan php artisan make:controller --invokable dan make:class Services/... --no-interaction. Ikuti app/Http/Controllers/Admin/DashboardController.php. Tidak ada input server yang membutuhkan Form Request. Relasi CoursePackage subject, imageFile (disk public saja lalu url()), sessions.mentor, paidOrder sudah ada. Eager load cegah N+1. Waktu UTC. Kirim props courses typed Inertia saja.
- resources/js/pages/courses.tsx ganti paths dan catalog statis. Gunakan Tailwind 4, token resources/css/student.css, pertahankan Course bersama milik welcome. resources/js/components/coursiva.tsx Contact juga dipakai resources/js/layouts/student-layout.tsx. Gunakan usePage untuk sumber pilihan khusus courses. Jangan buat perubahan lint di luar cakupan.
- tests/Feature gunakan Pest RefreshDatabase, php artisan make:test --pest --no-interaction. Periksa StudySeeder dan AdminTest untuk fixture. Uji izin tamu, urutan, kelayakan paket termasuk batas waktu, props, kosong. Perbarui NS-02 parsial di docs/product/FEATURE-LIST.md, docs/ui-ux/PAGE-SPECIFICATION.md dan CHANGELOG.md Unreleased.

## Verification

Jalankan vendor/bin/pint --dirty --format agent, php artisan test --compact pada tes katalog dan ExampleTest, composer types:check, npm run check, npm run types:check, npm run build. Laporkan hasil. Pengujian visual browser ditangani sesi induk.

## Review Triage Log

- Medium, patch. Pengambilan sesi terpisah dapat membaca jadwal yang berbeda saat admin mengedit paket. Gunakan transaksi baca MySQL.
- Low, patch. Opsi filter satu baris perlu mencapai tinggi 44 px.
- Low, patch. Tombol Kontak pada footer perlu penanda bahasa Indonesia.
- False. Catatan tentang autentikasi berasal dari pekerjaan paralel. Perubahan tersebut dipertahankan.
