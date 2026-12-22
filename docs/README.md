# Indeks dokumentasi Neva Study

Mulai dari [kondisi awal](../_bmad-output/discovery.md) dan [peta proyek](architecture/PROJECT-STRUCTURE.md). Gunakan [catatan keputusan](architecture/ADR/001-transaksi-dan-pengiriman.md) untuk meninjau konsekuensi penguncian paket dan pengiriman.

| Tugas | Acuan utama | Kegunaan |
|---|---|---|
| Fitur | [PRD](../prd.md), [daftar fitur](product/FEATURE-LIST.md), [aturan bisnis](product/BUSINESS-RULES.md), [arsitektur](architecture.md) | Tentukan ID, status, batas dan keputusan bisnis. |
| Database | [ERD](database/ERD.md), [kamus data](database/DATA-DICTIONARY.md), [integritas](database/DATABASE-RULES.md) | Cocokkan atribut, transaksi dan skema target. |
| Backend | [Arsitektur](architecture.md), [alur](architecture/SYSTEM-FLOW.md), [backend](engineering/BACKEND-RULES.md), [standar](engineering/CODING-STANDARDS.md) | Tempatkan validasi dan keputusan pada lapisan yang tepat. |
| Frontend dan UI | [Desain](../design.md), [sistem desain](ui-ux/DESIGN-SYSTEM.md), [halaman](ui-ux/PAGE-SPECIFICATION.md), [komponen](ui-ux/COMPONENT-RULES.md), [admin](ui-ux/admin/DESIGN.md), [frontend](engineering/FRONTEND-RULES.md) | Rancang interaksi dan kondisi tampilan per peran. |
| Akun dan izin | [Autentikasi](security/AUTHENTICATION.md), [otorisasi](security/AUTHORIZATION.md), [peran](product/USER-ROLES.md), [keamanan](security/SECURITY-RULES.md) | Periksa siapa yang boleh membaca dan mengubah data. |
| API | [Kontrak internal](api/API-SPECIFICATION.md), [integrasi](api/INTEGRATIONS.md), [keamanan](security/SECURITY-RULES.md) | Bedakan usulan rute dan layanan eksternal. |
| Pengujian | [Strategi tes](engineering/TESTING-RULES.md), [kriteria penerimaan](../prd.md) | Pilih pemeriksaan yang sesuai dengan dampak perubahan. |
| Deployment | [Environment](deployment/ENVIRONMENT.md), [deployment](deployment/DEPLOYMENT.md), [keamanan](security/SECURITY-RULES.md) | Periksa hosting, antrean, backup dan pemulihan. |

[Instalasi](../README.md) · [Kontribusi](../CONTRIBUTING.md) · [Pelaporan keamanan](../SECURITY.md) · [Perubahan](../CHANGELOG.md)
