# Dokumentasi Terpadu SIM-ASET UNUGHA Cilacap

Dokumen ini memetakan integrasi:
1. **Modul Praktikum Pengembangan Aplikasi Web (Prodi SI UNUGHA Smt 5)** — PRD, SRS (FR-01 s/d FR-04, NFR-01 s/d NFR-02), ERD 4 entitas inti, Clean Architecture, React + Vite + Tailwind CSS.
2. **Dokumen Desain Sistem Manajemen Aset UNUGHA (SIMASET-UNUGHA-DES-001)** — Siklus hidup aset 6 tahap, 8 peran RBAC, 10 status aset, kode aset unik tidak boleh dipakai ulang (`UGH-[KATEGORI]-[TAHUN]-[URUT]`), serta Audit Trail & Stock Opname.

## Target Deployment
- **Frontend:** Vercel (`https://app.syifanur.my.id`)
- **Database & Auth:** Supabase PostgreSQL (`supabase/schema.sql`)