# Integrasi target

| Layanan | Kontrak | Pemulihan |
|---|---|---|
| Fonnte | POST HTTPS ke `https://api.fonnte.com/send` dari server dengan token pada Authorization, target WhatsApp dan message | Periksa status HTTP dan hasil aplikasi. Simpan ID provider jika tersedia. Respons diterima bukan bukti dibaca. |
| Email | Laravel Mail melalui SMTP dengan TLS sesuai konfigurasi pengirim. Penerima memakai email pemesan. | Catat kegagalan autentikasi, kuota atau koneksi secara aman. Periksa dukungan akun dan batas hosting sebelum aktivasi. |
| Google Drive | Admin membuka tautan privat, mengundang email pembeli lalu mencatat keberhasilan | Periksa daftar akses jika hasil meragukan. Jangan mencatat undangan sebelum diberikan. |

## Pengiriman

Checkout mencatat `payment_submitted` untuk email dan WhatsApp. Keputusan membatalkan pesan awal yang masih menunggu atau gagal. `payment_approved` melampirkan PDF dari Dompdf di email dan `payment_rejected` menyertakan alasan di kedua kanal. Email `refund_completed` melampirkan gambar asli transfer balik. Simpan PDF di disk privat untuk digunakan lagi saat retry. Jangan mengirim email tanpa lampiran wajib.

Persetujuan, penolakan dan perubahan jadwal langsung oleh admin mencatat email dan WhatsApp per revisi. Isi pesan mencakup nomor pesanan, paket, sesi, jadwal semula dan hasil berupa jadwal baru atau alasan penolakan.

- Buat catatan per kanal untuk setiap peristiwa. Sertakan identitas pesanan, peristiwa, kanal, dan bila relevan ID sesi serta revisi jadwal dalam kunci unik. Enkripsi isi pesan.
- Ambil pesan pending yang sudah jatuh tempo secara atomik menjadi processing. Periksa jadwal terbaru sebelum menghubungi provider. Lewati pesan cancelled atau sesi yang sudah mulai.
- Catat sent ketika provider menerima permintaan. Simpan attempts dan alasan aman saat failed. Periksa hasil tak pasti seperti timeout setelah kirim sebelum melakukan percobaan ulang. Hindari klaim jaminan pengiriman tepat satu kali pada layanan eksternal.
- Admin mengulang hanya pesan gagal menggunakan catatan yang sama. Pantau processing yang tertahan. Kegagalan WhatsApp tidak mengulang email yang berhasil.

[Aturan waktu](../product/BUSINESS-RULES.md) · [Konfigurasi](../deployment/ENVIRONMENT.md)
