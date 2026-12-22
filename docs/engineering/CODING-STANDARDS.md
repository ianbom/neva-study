# Standar perubahan

1. Baca instruksi proyek, cek versi dan contoh terdekat. Batasi perubahan pada kebutuhan dengan ID PRD. Pisahkan perapian yang tidak berkaitan.
2. Gunakan nama domain konsisten dengan DBML. PHP memakai tipe parameter, tipe hasil, kurung kurawal serta enum TitleCase dengan nilai penyimpanan sesuai DBML. TypeScript memakai tipe yang menjelaskan bentuk data, tanpa any untuk melewati pemeriksaan.
3. Pertahankan konvensi nama file tetangga. Gunakan generator Artisan untuk komponen Laravel. Jangan mengubah file hasil Wayfinder secara manual.
4. Hindari dependensi baru bila proyek sudah menyediakan fasilitas yang dibutuhkan. Persetujuan diperlukan untuk perubahan dependensi.
5. Format PHP yang diubah dengan `vendor/bin/pint --dirty --format agent`. Jalankan [pemeriksaan relevan](TESTING-RULES.md) dan tinjau diff.
