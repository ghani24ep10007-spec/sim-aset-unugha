# LAPORAN PENGEMBANGAN APLIKASI WEB MODERN (CLOUD VERCEL & SUPABASE)
## SISTEM INFORMASI MANAJEMEN ASET (SIM-ASET) UNUGHA CILACAP & PORTAL JASA WEBAPP

- **Institusi:** Universitas Nahdlatul Ulama Al Ghazali (UNUGHA) Cilacap — Program Studi Sistem Informasi (Semester 5)
- **Domain Produksi:** https://app.syifanur.my.id/
- **URL Cloud Vercel:** https://ghani-jasa-secsion.vercel.app
- **Arsitektur:** 100% Cloud Serverless (React + Vite + Tailwind CSS v4 di Vercel & PostgreSQL di Supabase — Tanpa Docker)

---

## BAB I. PENDAHULUAN & PRODUCT REQUIREMENTS DOCUMENT (PRD)
1. **Latar Belakang & Rumusan Masalah:** Digitalisasi pencatatan inventaris dan pelacakan peminjaman aset kampus UNUGHA (proyektor, kamera, perangkat jaringan, laboratorium, ruang rapat) yang sebelumnya manual/tersebar pada spreadsheet, sehingga rawan duplikasi kode, kesulitan pelacakan lokasi, dan laporan lambat.
2. **Tujuan:** Membangun satu sumber data aset terpusat (*single source of truth*), memastikan keterlacakan (*traceability*), menerapkan hak akses berbasis peran (RBAC), menyediakan alur peminjaman & stock opname, serta beroperasi online 24/7 di cloud Vercel & Supabase tanpa bergantung pada server laptop lokal.
3. **Target Pengguna (User Roles):**
   - **MVP Praktikum:** Admin Sarpras, Dosen/Staf Unit (Peminjam), Pimpinan/Dekanat.
   - **Pengembangan Desain Sistem (8 Role):** Pimpinan/Approver, Admin Sistem, Pengelola Aset, Petugas Unit, Keuangan, Teknisi/Pemeliharaan, Auditor, dan Pengguna Peminjam.
4. **Ruang Lingkup MVP:** Autentikasi berbasis role, CRUD master & register aset (kode unik permanen), transaksi peminjaman & pengembalian, Stock Opname, Audit Trail append-only, serta integrasi Portal Jasa WebApp (`ghani-jasa-secsion`).

## BAB II. SOFTWARE REQUIREMENTS SPECIFICATION (SRS)
| Kode | Kategori | Spesifikasi Kebutuhan |
| :--- | :--- | :--- |
| FR-01 | Fungsional | Login dan pengendalian akses berbasis peran (RBAC). |
| FR-02 | Fungsional | Admin dapat menambah, mengubah, menonaktifkan (soft-delete), dan mencari data aset berdasarkan kode inventaris/kategori. |
| FR-03 | Fungsional | Peminjam mengajukan peminjaman aset berstatus `Tersedia`; sistem otomatis mengubah status menjadi `Menunggu Persetujuan`. |
| FR-04 | Fungsional | Sistem mencatat tanggal pinjam, rencana kembali, aktual kembali, dan kondisi fisik saat dikembalikan. |
| FR-05 | Fungsional | Stock Opname & Audit Trail mencatat seluruh transaksi penting secara kronologis tanpa dapat dihapus pengguna biasa. |
| NFR-01 | Non-Fungsional | Antarmuka responsif (mobile-first) dengan waktu respons cepat (target <= 3 detik). |
| NFR-02 | Non-Fungsional | Kredensial API & koneksi Supabase wajib disimpan pada `.env` (lokal) dan Environment Variables (Vercel), tidak boleh masuk Git publik. |

## BAB III. PEMODELAN PROSES BISNIS (UML) & ATURAN BISNIS
1. **Siklus Hidup Aset (6 Tahap):** Perencanaan Kebutuhan -> Pengadaan/Penerimaan -> Registrasi & Label QR -> Penempatan & Peminjaman -> Pemeliharaan & Stock Opname -> Penghapusan (Nonaktif/Arsip Audit).
2. **Aturan Bisnis Inti:**
   - Format kode unik stabil: `UGH-[KATEGORI]-[TAHUN]-[NOMOR URUT]` (contoh: `UGH-MMD-2026-000001`).
   - Kode aset yang sudah pernah terbit **dilarang digunakan kembali** walaupun aset dihapus.
   - Aset dengan transaksi terbuka (`Dipinjam` / `Menunggu Persetujuan`) tidak dapat dihapus.
   - Penghapusan bersifat **soft-delete** (`status = 'Dihapus'`, `is_active = false`) agar histori audit terjaga.

## BAB IV. PERANCANGAN BASIS DATA (ERD & SUPABASE POSTGRESQL)
- **4 Entitas Inti Praktikum:** `users`, `categories`, `assets`, `loans`.
- **Entitas Lanjutan Desain Sistem & Portal Jasa:** `org_units`, `locations`, `asset_assignments`, `audit_logs`, dan `portal_orders`.
- **Keamanan Data:** Constraint `UNIQUE(kode_aset)`, Foreign Key tervalidasi, indeks pencarian (`idx_assets_kode`, `idx_assets_status`), serta Row Level Security (RLS) di Supabase (`supabase/schema.sql`).

## BAB V. ARSITEKTUR SISTEM, CLEAN ARCHITECTURE & UI/UX
- **Struktur Direktori:** Pemisahan `/docs`, `/supabase`, `/src/components` (`Navbar.jsx`, `Footer.jsx`), `/src/pages` (`Dashboard.jsx`, `DataAset.jsx`, `Peminjaman.jsx`, `AuditOpname.jsx`, `JasaPortal.jsx`), `/src/services` (`supabaseClient.js`), dan `/src/utils` (`formatters.js`).
- **Standar Visual UNUGHA:** Warna utama Emerald Green (`#065F46` / `emerald-800`), latar belakang netral `#F8FAFC` (`slate-50`), tata letak responsif Tailwind CSS v4 + ikon `lucide-react`.

## BAB VI. IMPLEMENTASI DEPLOYMENT (VERCEL + SUPABASE) & PENGUJIAN
1. **Migrasi No-Docker:** Seluruh layanan dipindahkan dari kontainer lokal (`webcraft-app` & `ghani-cloudflared`) ke Vercel (`ghani-jasa-secsion`) + Supabase PostgreSQL dengan `vercel.json` SPA rewrites.
2. **Routing Domain:** Custom domain `app.syifanur.my.id` diarahkan melalui Cloudflare DNS (`CNAME app -> cname.vercel-dns.com`, DNS Only) agar online 24/7 tanpa laptop menyala.
3. **Skenario Pengujian UAT:** Registrasi kode unik anti-duplikat, alur pinjam -> setujui -> kembalikan, kunci penghapusan aset yang sedang dipinjam, pencatatan otomatis ke Audit Trail, serta verifikasi build produksi `npm run build` bebas error.