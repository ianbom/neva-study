# Alur sistem target

## Pembayaran dan pemenuhan

```mermaid
flowchart TD
    A[Pilih satu item dan rekening aktif] --> B[Transfer dan unggah bukti]
    B --> C{Admin periksa mutasi}
    C -->|Meragukan| D[Tetap pending]
    D --> C
    C -->|Tidak valid atau duplikat| E[Rejected dengan alasan]
    C -->|Transfer sah| F{Jenis pesanan}
    F -->|Digital| G[Paid dan tunggu undangan]
    G --> H[Admin undang melalui Drive dan catat waktu]
    F -->|Kursus| I{Kunci paket dan periksa pemenang}
    I -->|Tersedia| J[Paid dan tutup paket]
    J --> K[PDF lewat email dan petunjuk Cek Pesanan lewat dua kanal]
    J --> L[Jadwalkan WhatsApp per pertemuan]
    I -->|Transfer lain sah| M[Refund pending]
    M --> N[Transfer balik dan simpan bukti]
```

## Perubahan per pertemuan

```mermaid
flowchart TD
    A[Validasi sesi pesanan kelas lunas] --> B[Usulan pending]
    B --> C{Keputusan admin}
    C -->|Tolak| D[Jadwal tetap]
    C -->|Setujui| E{Jadwal masih berlaku dan mentor bebas}
    F[Perubahan langsung admin] --> E
    E -->|Tidak| G[Minta waktu baru]
    E -->|Ya| H[Simpan sesi dan riwayat]
    H --> I[Batalkan pengingat lama dan hitung ulang]
    I --> J[Beri tahu pemesan]
    D --> J
```

Lihat [aturan produk](../product/BUSINESS-RULES.md) untuk kondisi batas dan [transaksi](../database/DATABASE-RULES.md) untuk penanganan konflik.
