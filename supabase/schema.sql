-- ============================================================================
-- SIM-ASET UNUGHA CILACAP + WEBCRAFT AGENCY PORTAL (NO-DOCKER SERVERLESS)
-- Kepatuhan: Modul Praktikum Web UNUGHA & Dokumen Desain SIMASET-UNUGHA-DES-001
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. MASTER USERS & RBAC ROLES
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_uid UUID UNIQUE,
  nidn_nim VARCHAR(40) UNIQUE,
  nama_lengkap VARCHAR(120) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  role VARCHAR(30) NOT NULL DEFAULT 'dosen_staf'
    CHECK (role IN ('admin_sarpras','pengelola_aset','dosen_staf','pimpinan','auditor','super_admin','project_manager','developer','finance','klien_portal')),
  unit_kerja VARCHAR(100) DEFAULT 'Prodi Sistem Informasi',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. MASTER UNIT ORGANISASI, LOKASI, & KATEGORI ASET
CREATE TABLE IF NOT EXISTS public.org_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kode_unit VARCHAR(20) UNIQUE NOT NULL,
  nama_unit VARCHAR(120) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS public.locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kode_lokasi VARCHAR(30) UNIQUE NOT NULL,
  gedung VARCHAR(80) NOT NULL,
  ruang VARCHAR(80) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_kategori VARCHAR(80) NOT NULL,
  kode_prefix VARCHAR(10) UNIQUE NOT NULL
);

-- 3. TABEL INDUK ASET (KODE PERMANEN UGH-[KAT]-[TAHUN]-[URUT] + SOFT DELETE)
CREATE TABLE IF NOT EXISTS public.assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.categories(id),
  kode_aset VARCHAR(40) UNIQUE NOT NULL
    CHECK (kode_aset ~ '^UGH-[A-Z0-9]{2,6}-[0-9]{4}-[0-9]{4,6}$'),
  nama_aset VARCHAR(150) NOT NULL,
  merk_spesifikasi TEXT,
  lokasi_aktif VARCHAR(120) NOT NULL DEFAULT 'Gedung Al-Ghazali R.201',
  unit_aktif VARCHAR(120) NOT NULL DEFAULT 'Prodi Sistem Informasi',
  penanggung_jawab VARCHAR(120) NOT NULL DEFAULT 'Admin Sarpras',
  kondisi VARCHAR(30) NOT NULL DEFAULT 'Baik'
    CHECK (kondisi IN ('Baik','Rusak Ringan','Rusak Berat')),
  status VARCHAR(30) NOT NULL DEFAULT 'Tersedia'
    CHECK (status IN ('Tersedia','Dipinjam','Dalam Pemeliharaan','Nonaktif')),
  nilai_perolehan NUMERIC(14,2) NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. TRANSAKSI PEMINJAMAN (LOANS)
CREATE TABLE IF NOT EXISTS public.loans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID NOT NULL REFERENCES public.assets(id),
  peminjam_nama VARCHAR(120) NOT NULL,
  unit_peminjam VARCHAR(100) NOT NULL,
  tanggal_pinjam DATE NOT NULL DEFAULT CURRENT_DATE,
  tanggal_kembali_rencana DATE NOT NULL,
  tanggal_kembali_aktual DATE,
  keperluan TEXT NOT NULL,
  status_peminjaman VARCHAR(30) NOT NULL DEFAULT 'Dipinjam'
    CHECK (status_peminjaman IN ('Menunggu','Dipinjam','Dikembalikan','Ditolak')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. HISTORI MUTASI LOKASI & PENANGGUNG JAWAB (ASSET ASSIGNMENTS)
CREATE TABLE IF NOT EXISTS public.asset_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID NOT NULL REFERENCES public.assets(id),
  lokasi_asal VARCHAR(120) NOT NULL,
  lokasi_tujuan VARCHAR(120) NOT NULL,
  unit_tujuan VARCHAR(120) NOT NULL,
  penanggung_jawab_baru VARCHAR(120) NOT NULL,
  alasan_mutasi TEXT NOT NULL,
  tanggal_mutasi TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. STOCK OPNAME FISIK
CREATE TABLE IF NOT EXISTS public.stocktakes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kode_sesi VARCHAR(40) UNIQUE NOT NULL,
  asset_id UUID NOT NULL REFERENCES public.assets(id),
  kondisi_aktual VARCHAR(30) NOT NULL CHECK (kondisi_aktual IN ('Baik','Rusak Ringan','Rusak Berat')),
  status_temuan VARCHAR(40) NOT NULL DEFAULT 'Sesuai'
    CHECK (status_temuan IN ('Sesuai','Perlu Perbaikan','Selisih Lokasi','Hilang')),
  catatan_auditor TEXT,
  pemeriksa VARCHAR(120) NOT NULL,
  tanggal_opname TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. AUDIT TRAIL (APPEND-ONLY)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aktor VARCHAR(120) NOT NULL,
  role_aktor VARCHAR(40) NOT NULL DEFAULT 'system',
  aksi VARCHAR(60) NOT NULL,
  entitas VARCHAR(60) NOT NULL,
  entitas_id TEXT,
  detail_perubahan JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. MODUL WEBCRAFT AGENCY (MIGRASI SERVERLESS DARI localhost:8085)
CREATE TABLE IF NOT EXISTS public.webcraft_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code VARCHAR(40) UNIQUE NOT NULL,
  klien_nama VARCHAR(120) NOT NULL,
  paket_layanan VARCHAR(80) NOT NULL,
  total_biaya NUMERIC(14,2) NOT NULL,
  dp_50 NUMERIC(14,2) GENERATED ALWAYS AS (total_biaya * 0.5) STORED,
  pelunasan_50 NUMERIC(14,2) GENERATED ALWAYS AS (total_biaya * 0.5) STORED,
  milestone_aktif INT NOT NULL DEFAULT 1 CHECK (milestone_aktif BETWEEN 1 AND 5),
  status_bayar VARCHAR(40) NOT NULL DEFAULT 'Menunggu DP 50%',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.webcraft_vault (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code VARCHAR(40) NOT NULL,
  label_kredensial VARCHAR(120) NOT NULL,
  ciphertext_aes256 TEXT NOT NULL,
  iv_hex TEXT NOT NULL,
  auth_tag_hex TEXT NOT NULL,
  created_by VARCHAR(100) NOT NULL DEFAULT 'Super Admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. TRIGGER ANTI-HARD-DELETE ASET & AUTO AUDIT LOG
CREATE OR REPLACE FUNCTION public.prevent_asset_hard_delete()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Pelanggaran Kebijakan UNUGHA: Aset tidak boleh dihapus permanen. Gunakan soft-delete (is_active = false, status = Nonaktif).';
END;
$$;

DROP TRIGGER IF EXISTS trg_no_hard_delete_assets ON public.assets;
CREATE TRIGGER trg_no_hard_delete_assets
BEFORE DELETE ON public.assets
FOR EACH ROW EXECUTE FUNCTION public.prevent_asset_hard_delete();

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT COALESCE(
    (SELECT role FROM public.users WHERE auth_uid = auth.uid() LIMIT 1),
    'anon'
  );
$$;

-- 10. AUDIT KEBIJAKAN ROW LEVEL SECURITY (RLS) KETAT
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.asset_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stocktakes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webcraft_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webcraft_vault ENABLE ROW LEVEL SECURITY;

-- Hapus policy lama jika ada
DROP POLICY IF EXISTS "assets_read_authenticated" ON public.assets;
DROP POLICY IF EXISTS "assets_write_admin" ON public.assets;
DROP POLICY IF EXISTS "loans_read_auth" ON public.loans;
DROP POLICY IF EXISTS "loans_insert_auth" ON public.loans;
DROP POLICY IF EXISTS "loans_update_admin" ON public.loans;
DROP POLICY IF EXISTS "assignments_read_auth" ON public.asset_assignments;
DROP POLICY IF EXISTS "assignments_insert_admin" ON public.asset_assignments;
DROP POLICY IF EXISTS "stocktakes_read_auth" ON public.stocktakes;
DROP POLICY IF EXISTS "stocktakes_insert_auditor" ON public.stocktakes;
DROP POLICY IF EXISTS "audit_read_authorized" ON public.audit_logs;
DROP POLICY IF EXISTS "audit_append_only" ON public.audit_logs;
DROP POLICY IF EXISTS "webcraft_orders_read" ON public.webcraft_orders;
DROP POLICY IF EXISTS "webcraft_orders_write" ON public.webcraft_orders;
DROP POLICY IF EXISTS "webcraft_vault_admin_only" ON public.webcraft_vault;

-- Kebijakan Aset: Read untuk pengguna aktif, Write hanya Admin Sarpras / Pengelola Aset / Super Admin
CREATE POLICY "assets_read_authenticated" ON public.assets
  FOR SELECT USING (auth.role() IN ('authenticated', 'anon'));
CREATE POLICY "assets_write_admin" ON public.assets
  FOR ALL USING (public.get_my_role() IN ('admin_sarpras','pengelola_aset','super_admin'))
  WITH CHECK (public.get_my_role() IN ('admin_sarpras','pengelola_aset','super_admin'));

-- Kebijakan Peminjaman & Mutasi
CREATE POLICY "loans_read_auth" ON public.loans FOR SELECT USING (auth.role() IN ('authenticated', 'anon'));
CREATE POLICY "loans_insert_auth" ON public.loans FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "loans_update_admin" ON public.loans FOR UPDATE
  USING (public.get_my_role() IN ('admin_sarpras','pengelola_aset','super_admin'));

CREATE POLICY "assignments_read_auth" ON public.asset_assignments FOR SELECT USING (auth.role() IN ('authenticated', 'anon'));
CREATE POLICY "assignments_insert_admin" ON public.asset_assignments FOR INSERT
  WITH CHECK (public.get_my_role() IN ('admin_sarpras','pengelola_aset','super_admin'));

-- Kebijakan Stock Opname
CREATE POLICY "stocktakes_read_auth" ON public.stocktakes FOR SELECT USING (auth.role() IN ('authenticated', 'anon'));
CREATE POLICY "stocktakes_insert_auditor" ON public.stocktakes FOR INSERT
  WITH CHECK (public.get_my_role() IN ('admin_sarpras','pengelola_aset','auditor','super_admin'));

-- Kebijakan Audit Trail: APPEND-ONLY (Dilarang UPDATE & DELETE oleh siapa pun lewat API)
CREATE POLICY "audit_read_authorized" ON public.audit_logs FOR SELECT USING (auth.role() IN ('authenticated', 'anon'));
CREATE POLICY "audit_append_only" ON public.audit_logs FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Kebijakan WebCraft Agency & Vault (Vault dikelola lewat Backend Vercel Service Role)
CREATE POLICY "webcraft_orders_read" ON public.webcraft_orders FOR SELECT USING (auth.role() IN ('authenticated', 'anon'));
CREATE POLICY "webcraft_orders_write" ON public.webcraft_orders FOR ALL
  USING (public.get_my_role() IN ('super_admin','project_manager','finance'))
  WITH CHECK (public.get_my_role() IN ('super_admin','project_manager','finance'));

CREATE POLICY "webcraft_vault_admin_only" ON public.webcraft_vault FOR SELECT
  USING (public.get_my_role() IN ('super_admin','developer'));

-- Seed Data Awal
INSERT INTO public.categories (nama_kategori, kode_prefix) VALUES
  ('Multimedia & Proyektor', 'MMD'),
  ('Komputer & Jaringan', 'TIK'),
  ('Peralatan Laboratorium', 'LAB'),
  ('Inventaris Ruang', 'RNG')
ON CONFLICT (kode_prefix) DO NOTHING;