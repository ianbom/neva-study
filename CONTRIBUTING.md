# Kontribusi

1. Pilih ID [PRD](prd.md). Baca aturan dan kode terkait. Nyatakan dampak, asumsi dan cara menguji sebelum perubahan.
2. Usulan alur kerja memakai branch terpisah per perubahan, misalnya `feat/ns-04-rekening`. Ikuti kebijakan tim jika sudah ditetapkan. Jaga pekerjaan pengguna di luar cakupan.
3. Gunakan [standar kode](docs/engineering/CODING-STANDARDS.md) dan [rencana tes](docs/engineering/TESTING-RULES.md). Untuk dokumen, periksa tautan, konsistensi keputusan, diagram dan rahasia.
4. Saat diotorisasi, buat commit terfokus dengan tujuan jelas. Sertakan ID kebutuhan, ringkasan, risiko, hasil uji, perubahan data dan cara rollback pada pull request. Sertakan tampilan desktop dan ponsel bila UI berubah.

## Definition of Done

- Alur normal dan gagal memenuhi kriteria penerimaan. Kontrol akses dan kerahasiaan tetap terlindungi.
- Tes yang relevan, lint, pemeriksaan tipe dan build sesuai dampak telah diperiksa. Catat yang gagal atau tidak berjalan.
- Tinjau diff, aksesibilitas, tautan dan kompatibilitas. Perbarui dokumen pemilik aturan, status fitur dengan bukti, dan [Unreleased](CHANGELOG.md).
- Agen memerlukan otorisasi sebelum mengubah dependensi, melakukan tindakan destruktif, menyentuh produksi, commit atau push.
