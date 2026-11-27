-- ============================================================================
-- SKEMA TERPADU SUPABASE POSTGRESQL (NO DOCKER)
-- 1. SIM-ASET UNUGHA (Modul Praktikum + Dokumen Desain Sistem)
-- 2. PORTAL JASA GHANI-JASA-SECSION (app.syifanur.my.id)
-- Jalankan 1x di Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS org_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kode_unit VARCHAR(20) UNIQUE NOT NULL,
  nama_unit VARCHAR(120) NOT NULL,
  jenis_unit VARCHAR(50) DEFAULT 'Fakultas/Unit',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kode_lokasi VARCHAR(30) UNIQUE NOT NULL,
  gedung VARCHAR(80) NOT NULL,
  lantai VARCHAR(20),
  ruang VARCHAR(80) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nidn_nim VARCHAR(40) UNIQUE,
  nama_lengkap VARCHAR(150) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  role VARCHAR(40) NOT NULL DEFAULT 'peminjam'
    CHECK (role IN ('admin_sarpras','peminjam','pimpinan','pengelola_aset','petugas_unit','keuangan','teknisi','auditor')),
  unit_kerja VARCHAR(120),
  org_unit_id UUID REFERENCES org_units(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_kategori VARCHAR(100) NOT NULL,
  kode_prefix VARCHAR(15) UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES categories(id) ON DELETE RESTRICT,
  org_unit_id UUID REFERENCES org_units(id),
  location_id UUID REFERENCES locations(id),
  kode_aset VARCHAR(60) UNIQUE NOT NULL,
  nama_aset VARCHAR(160) NOT NULL,
  merk_spesifikasi TEXT,
  serial_number VARCHAR(100),
  tanggal_perolehan DATE DEFAULT CURRENT_DATE,
  nilai_perolehan NUMERIC(15,2) DEFAULT 0,
  kondisi VARCHAR(30) NOT NULL DEFAULT 'Baik'
    CHECK (kondisi IN ('Baik','Rusak Ringan','Rusak Berat')),
  status VARCHAR(40) NOT NULL DEFAULT 'Tersedia'
    CHECK (status IN ('Draft','Diterima','Tersedia','Digunakan','Dipinjam','Dalam Pemeliharaan','Rusak','Diusulkan Hapus','Dihapus','Hilang','Menunggu Persetujuan')),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS loans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  asset_id UUID REFERENCES assets(id) ON DELETE RESTRICT,
  peminjam_nama VARCHAR(150) NOT NULL,
  unit_peminjam VARCHAR(120),
  tanggal_pinjam DATE NOT NULL DEFAULT CURRENT_DATE,
  tanggal_kembali_rencana DATE NOT NULL,
  tanggal_kembali_aktual DATE,
  keperluan TEXT NOT NULL,
  kondisi_kembali VARCHAR(30),
  status_peminjaman VARCHAR(40) NOT NULL DEFAULT 'Menunggu Persetujuan'
    CHECK (status_peminjaman IN ('Menunggu Persetujuan','Disetujui','Ditolak','Dikembalikan')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS asset_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID NOT NULL REFERENCES assets(id),
  org_unit_id UUID REFERENCES org_units(id),
  location_id UUID REFERENCES locations(id),
  custodian_name VARCHAR(150),
  start_at TIMESTAMPTZ DEFAULT NOW(),
  end_at TIMESTAMPTZ,
  alasan TEXT
);

CREATE TABLE IF NOT EXISTS audit_logs (
  log_id BIGSERIAL PRIMARY KEY,
  actor_email VARCHAR(150) DEFAULT 'admin@unugha.ac.id',
  action VARCHAR(60) NOT NULL,
  entity_type VARCHAR(60) NOT NULL,
  entity_id TEXT,
  detail TEXT,
  event_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS portal_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code VARCHAR(40) UNIQUE NOT NULL,
  client_name VARCHAR(140) NOT NULL,
  client_email VARCHAR(160) NOT NULL,
  whatsapp VARCHAR(40),
  package_name VARCHAR(120) NOT NULL,
  budget NUMERIC(15,2) NOT NULL DEFAULT 3200000,
  domain_requested VARCHAR(150),
  brief TEXT NOT NULL,
  status VARCHAR(60) NOT NULL DEFAULT 'Menunggu Konfirmasi',
  payment_status VARCHAR(40) NOT NULL DEFAULT 'Menunggu DP',
  progress INT NOT NULL DEFAULT 15 CHECK (progress BETWEEN 0 AND 100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assets_kode ON assets(kode_aset);
CREATE INDEX IF NOT EXISTS idx_assets_status ON assets(status);
CREATE INDEX IF NOT EXISTS idx_loans_status ON loans(status_peminjaman);
CREATE INDEX IF NOT EXISTS idx_orders_code ON portal_orders(order_code);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE portal_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "allow_read_categories" ON categories;
CREATE POLICY "allow_read_categories" ON categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "allow_all_assets" ON assets;
CREATE POLICY "allow_all_assets" ON assets FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "allow_all_loans" ON loans;
CREATE POLICY "allow_all_loans" ON loans FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "allow_read_audit" ON audit_logs;
CREATE POLICY "allow_read_audit" ON audit_logs FOR SELECT USING (true);
DROP POLICY IF EXISTS "allow_insert_audit" ON audit_logs;
CREATE POLICY "allow_insert_audit" ON audit_logs FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "allow_all_orders" ON portal_orders;
CREATE POLICY "allow_all_orders" ON portal_orders FOR ALL USING (true) WITH CHECK (true);

INSERT INTO categories (nama_kategori, kode_prefix) VALUES
  ('Perangkat Multimedia', 'MMD'),
  ('Komputer & Jaringan', 'TIK'),
  ('Peralatan Laboratorium', 'LAB'),
  ('Ruang & Fasilitas', 'RNG')
ON CONFLICT (kode_prefix) DO NOTHING;

INSERT INTO assets (category_id, kode_aset, nama_aset, merk_spesifikasi, kondisi, status, nilai_perolehan)
SELECT c.id, v.kode, v.nama, v.spek, v.kondisi, v.status, v.nilai
FROM (VALUES
  ('MMD', 'UGH-MMD-2026-000001', 'Proyektor LCD Ruang Kuliah', 'Epson EB-X500 3600 Lumens', 'Baik', 'Tersedia', 7500000),
  ('TIK', 'UGH-TIK-2026-000002', 'Switch Managed Lab SI', 'MikroTik CRS326-24G', 'Baik', 'Digunakan', 3400000),
  ('MMD', 'UGH-MMD-2026-000003', 'Kamera Dokumentasi Kampus', 'Canon EOS M50 Mark II', 'Baik', 'Tersedia', 10200000),
  ('LAB', 'UGH-LAB-2026-000004', 'Server Praktikum Jaringan', 'Dell PowerEdge T150 Xeon', 'Rusak Ringan', 'Dalam Pemeliharaan', 21500000)
) AS v(prefix, kode, nama, spek, kondisi, status, nilai)
JOIN categories c ON c.kode_prefix = v.prefix
ON CONFLICT (kode_aset) DO NOTHING;

INSERT INTO portal_orders (order_code, client_name, client_email, whatsapp, package_name, budget, domain_requested, brief, status, payment_status, progress) VALUES
  ('WC-2026-1001', 'PT Nusantara Digital', 'client@syifanur.my.id', '081234567890', 'WebApp Custom Sistem Informasi', 6500000, 'nusantaradigital.my.id', 'Portal manajemen klien dan analitik real-time di Vercel + Supabase.', 'Pengembangan Backend & UI', 'DP Terverifikasi', 70),
  ('WC-2026-1002', 'Klinik Sehat Cilacap', 'admin@kliniksehat.my.id', '081399887766', 'Company Profile + CMS', 3200000, 'kliniksehat.my.id', 'Profil layanan klinik dan antrean pasien online.', 'Selesai (BAST Terbit)', 'Lunas', 100)
ON CONFLICT (order_code) DO NOTHING;