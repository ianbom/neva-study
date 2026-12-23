---
title: Cek Pesanan dan pengajuan perubahan jadwal
type: feature
ticket: ''
created: '2026-12-23'
status: built
baseline_revision: '876553255b1a11b1cc9c66a1f9fb8462e201bc4f'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
    [
        docs/ui-ux/student/DESIGN.md,
        docs/product/BUSINESS-RULES.md,
        docs/security/AUTHORIZATION.md,
    ]
---

<frozen-after-approval>

## Intent

Pelajar tanpa akun membuka Cek Pesanan dari navbar NAVA, memeriksa status kelas dan mengajukan perubahan per sesi di halaman yang sama. Admin memutuskan melalui dashboard dan kedua kanal mengirim hasil. Pengguna telah menyetujui rencana ini, termasuk perubahan aturan kode akses pada panduan lama.

## Boundaries & Constraints

**Always:** Bahasa Indonesia. Pertahankan semua perubahan lokal pengguna termasuk checkout dan pengiriman yang sudah dikembangkan. Hanya uji terisolasi dengan SQLite memori, transport email array, HTTP palsu. Gunakan Laravel, Pest, Inertia React, Wayfinder, Tailwind sesuai panduan. Skill tersebut telah diumumkan. Implementasi langsung tanpa workflow BMAD tambahan. Jangan delegasikan lagi.

**Never:** Tidak ada migrasi, dependensi, perubahan .env, kirim pesan nyata, data pelanggan nyata untuk tes, git restore, commit atau push. Jangan akses pesanan digital di halaman ini. Jangan tampilkan label demo, contoh atau simulasi.

## Tasks and Acceptance

- [x] routes/web.php, app/Http/Controllers dan Requests. GET /cek-pesanan untuk halaman, POST jalur sama memvalidasi kode order dan WhatsApp, DELETE menghapus akses, POST /cek-pesanan/sesi/{session}/perubahan mengajukan. Normalisasi ORD-… dari checkout termasuk nomor pendek seeder, WhatsApp 08/628/+628 dengan spasi/tanda baca dan simpanan lama 08. Batasi percobaan, CSRF, pesan generik, regenerasi sesi saat cocok. Batasi satu order di sesi server, 30 menit tanpa aktivitas. Jangan bocorkan data kontak, bukti, kredensial di props, history, URL atau localStorage.
- [x] resources/js/layouts/student-layout.tsx, resources/js/app.tsx dan halaman baru. Navbar desktop dan ponsel Cek Pesanan, pertahankan tombol akun. Desain responsif profesional ungu, emas, lavender, putih, StudentLayout dan komponen proyek. Form dua input, Cek Pesanan Lain, keadaan error/loading/sukses. Tampilkan paket dan status untuk pending, rejected (alasan), refund_pending, refunded. Hanya paid menampilkan peserta dan kartu semua sesi, mendatang dahulu, nomor judul tanggal jam WIB tutor keterangan. Status dan usulan, alasan penolakan, jadwal lama dan perubahan admin. Dialog Ajukan Perubahan Jadwal dengan jadwal saat ini, tanggal baru, jam mulai, akhir otomatis, alasan wajib, batal dan kirim.
- [x] app/Services/ScheduleService.php. Server verifikasi order lunas dan kepemilikan sesi di transaksi dengan lock, revisi dan pencegahan pengajuan ganda. Hanya sebelum sesi mulai, jadwal baru berbeda dan di masa depan, tutor serta durasi tetap. Konversi WIB ke UTC. Satu pending per sesi, jadwal lama berlaku. Sesudah ditolak boleh mengajukan lagi. Pengajuan masuk daftar Perubahan Jadwal admin yang sudah ada, tanpa email admin. Terima bentrok saat mengajukan, cegah saat persetujuan termasuk usulan kedaluwarsa. Pertahankan pembatalan dan pengingat lama/baru sesuai mekanisme.
- [x] Gunakan Notification::record dan antrean existing untuk email dan WhatsApp saat disetujui, ditolak (alasan wajib), atau diubah langsung oleh admin. Pesan berisi nomor order, paket, sesi, jadwal semula, hasil, jadwal baru atau alasan. Deduplikasi per kanal dan revisi, retry independen.
- [x] app/Services/OrderService.php, resources/js/pages/checkout-success.tsx dan resources/views/invoice.blade.php. Hentikan penerbitan dan pengiriman kode akses terpisah untuk kelas baru, gunakan nomor pesanan dan WhatsApp di petunjuk dan pesan, pertahankan kolom lama. Jaga alur produk digital.
- [x] Sesuaikan tes AdminTest dan OrderDeliveryTest terkait kode, tambah tes fitur. Perbarui docs terkait desain, API, keamanan, bisnis serta CHANGELOG. Cantumkan aktivasi scheduler, SMTP, Fonnte dan STUDY_DELIVERY_ENABLED=true saat rilis.

**Acceptance Criteria**

- Given pasangan valid, when diperiksa, then hanya kelas milik pelajar terlihat sesuai status. Pasangan salah, kedaluwarsa dan lintas order tidak dapat mengaksesnya.
- Given sesi mendatang, when mengajukan, then jadwal berlaku sampai persetujuan. Penolakan mempertahankan waktu. Bentrok dan sesi kedaluwarsa tidak dapat disetujui.
- Given keputusan, when pesan diproses, then kedua kanal menerima hasil dan kegagalan satu kanal tak mengulang kanal berhasil.
</frozen-after-approval>

## Code Map

Pakai kembali ScheduleService::revision/change/decide, DashboardService::schedule, Notification::record, SendStudyMessage dan routes/console.php. StudyRequest default khusus admin, pastikan request publik berizin. Format dan tes mengikuti checkout. Hindari perubahan luar lingkup.

## Implementation Notes

## Plan Change Log

## Review Triage Log

- Medium, diperbaiki. Rentang jam di dashboard menandai sesi lintas tengah malam dengan (+1 hari).
- Izin pengiriman lama tetap berlaku sesuai kamus data. Dokumen rilis menjelaskan pembatasan per pesanan.
- Medium, diperbaiki. Tampilan menghitung durasi relatif. Pemulihan riwayat memeriksa ulang sesi di server.
- Medium, diperbaiki. Setelah pengajuan, fokus kembali ke status pada kartu yang sama. Diperiksa di Chromium.

## Verification

- php artisan test --compact --filter="OrderLookup|Schedule|AdminTest|CheckoutTest|OrderDelivery|InvoiceTest" --no-interaction
- vendor/bin/pint --dirty --format agent
- composer types:check -- --memory-limit=512M
- npm run check
- npm run types:check
- npm run build
