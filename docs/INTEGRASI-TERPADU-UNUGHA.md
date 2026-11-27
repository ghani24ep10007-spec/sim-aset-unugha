# Dokumentasi Integrasi Penuh (100% Cloud Vercel + Supabase, No Docker)

- **Domain Utama:** https://app.syifanur.my.id/
- **Proyek Vercel:** https://vercel.com/ghanisyifanur-6980/ghani-jasa-secsion
- **Domain Vercel:** https://ghani-jasa-secsion.vercel.app
- **Referensi GitHub:** https://github.com/abyfineid/project-aset (Tersinkron (111 file terdeteksi, 16 dokumen/SQL disalin ke docs/ref-abyfineid))

## Cakupan Integrasi
1. **Modul Praktikum Web (Prodi SI UNUGHA Smt 5):** PRD, SRS (FR-01..FR-04, NFR-01..NFR-02), ERD 4 entitas inti, Clean Architecture, pemisahan Navbar.jsx & Footer.jsx, proteksi .env via .gitignore.
2. **Dokumen Desain Sistem Manajemen Aset UNUGHA (SIMASET-UNUGHA-DES-001):** 6 tahap siklus hidup aset, kode unik permanen (UGH-[KATEGORI]-[TAHUN]-[URUT]) anti-reuse, penghapusan soft-delete, Stock Opname, & Audit Trail append-only.
3. **Portal Jasa WebApp (ghani-jasa-secsion):** Pemesanan jasa pembuatan WebApp, tracking progres, dan cetak invoice melalui tabel portal_orders di Supabase.