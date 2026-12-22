# Kendali keamanan dan privasi

- Pertahankan CSRF pada mutasi melalui sesi. Validasi tipe, rentang, status dan kepemilikan. Gunakan parameter terikat dan daftar izin untuk kolom pengurutan. Render teks dengan escaping React. Batasi skema URL dan tujuan Drive yang diizinkan.
- Batasi ukuran dan jenis unggahan di PHP dan aplikasi. Periksa MIME dari isi, gunakan nama acak dan cegah eksekusi. Jangan menyajikan file privat melalui symlink publik. Batasi request ke akses kode, unggahan dan autentikasi.
- Simpan token Fonnte, kredensial Gmail serta kunci enkripsi hanya di server. Batasi tujuan HTTP keluar dan gunakan TLS. Sembunyikan body sensitif, kode, bukti, nomor rekening dan alamat penerima dari log.
- Catat nomor pesanan, perubahan status, waktu dan hasil tindakan. ERD merekam keputusan tanpa kolom ID admin karena hanya ada satu admin. Identitas per individu di balik akun bersama tidak dapat dibuktikan. Jangan berbagi kredensial.
- Kumpulkan data perwakilan saja. Tentukan retensi, akses cadangan, dan prosedur penghapusan sebelum produksi. Jangan menghapus berkas selama masih dirujuk.
- Uji dengan [skenario regresi](../engineering/TESTING-RULES.md). Laporkan temuan melalui [kebijakan keamanan](../../SECURITY.md).
