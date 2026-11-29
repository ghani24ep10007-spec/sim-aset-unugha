import React, { useState, useEffect } from 'react';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import DataAset from './pages/DataAset';
import TransaksiMutasi from './pages/TransaksiMutasi';
import StockOpnameAudit from './pages/StockOpnameAudit';
import WebCraftPortal from './pages/WebCraftPortal';
import { isSupabaseLive, supabase } from './services/supabaseClient';
import { checkBackendHealth } from './services/apiService';

const INITIAL_ASSETS = [
  {
    id: 'a-1',
    kode_aset: 'UGH-MMD-2026-000001',
    nama_aset: 'Proyektor Epson EB-X500',
    merk_spesifikasi: 'Epson 3600 Lumens HDMI',
    lokasi_aktif: 'Gedung Al-Ghazali R.201',
    unit_aktif: 'Prodi Sistem Informasi',
    penanggung_jawab: 'Admin Sarpras',
    kondisi: 'Baik',
    status: 'Tersedia',
    nilai_perolehan: 6850000,
    is_active: true
  },
  {
    id: 'a-2',
    kode_aset: 'UGH-TIK-2026-000001',
    nama_aset: 'Switch Managed Mikrotik CRS326',
    merk_spesifikasi: '24-Port Gigabit SFP+',
    lokasi_aktif: 'Ruang Server & Lab Jaringan',
    unit_aktif: 'UPT Teknologi Informasi',
    penanggung_jawab: 'Teknisi Jaringan',
    kondisi: 'Baik',
    status: 'Dipinjam',
    nilai_perolehan: 4200000,
    is_active: true
  },
  {
    id: 'a-3',
    kode_aset: 'UGH-LAB-2026-000001',
    nama_aset: 'Kamera Sony Alpha A6400 Kit',
    merk_spesifikasi: 'Mirrorless 4K Dokumentasi Kampus',
    lokasi_aktif: 'Studio Humas UNUGHA',
    unit_aktif: 'Biro Humas & Publikasi',
    penanggung_jawab: 'Staf Humas',
    kondisi: 'Rusak Ringan',
    status: 'Dalam Pemeliharaan',
    nilai_perolehan: 14500000,
    is_active: true
  }
];

const INITIAL_LOANS = [
  {
    id: 'l-1',
    asset_id: 'a-2',
    kode_aset: 'UGH-TIK-2026-000001',
    nama_aset: 'Switch Managed Mikrotik CRS326',
    peminjam_nama: 'Rizqi Ghani Adinata',
    unit_peminjam: 'Prodi Sistem Informasi',
    tanggal_kembali_rencana: '2026-12-05',
    keperluan: 'Praktikum Jaringan & Cloud Serverless',
    status_peminjaman: 'Dipinjam'
  }
];

const INITIAL_ASSIGNMENTS = [
  {
    id: 'm-1',
    kode_aset: 'UGH-MMD-2026-000001',
    lokasi_asal: 'Gudang Sarpras Pusat',
    lokasi_tujuan: 'Gedung Al-Ghazali R.201',
    penanggung_jawab_baru: 'Admin Sarpras',
    alasan_mutasi: 'BA-MUT-2026-01 Penempatan Ruang Kuliah SI',
    tanggal: '2026-11-28'
  }
];

const INITIAL_STOCKTAKES = [
  {
    id: 'so-1',
    kode_sesi: 'SO-2026-Q4-01',
    kode_aset: 'UGH-MMD-2026-000001',
    kondisi_aktual: 'Baik',
    status_temuan: 'Sesuai',
    pemeriksa: 'Auditor Internal UNUGHA',
    catatan_auditor: 'Label QR terpasang rapi, lampu proyektor normal.'
  }
];

const INITIAL_ORDERS = [
  {
    id: 'o-1',
    order_code: 'WC-2026-1001',
    klien_nama: 'Portal Akademik & UMKM Cilacap',
    paket_layanan: 'Enterprise WebApp (10 hal)',
    total_biaya: 10200000,
    dp_50: 5100000,
    milestone_aktif: 4,
    status_bayar: 'DP 50% Lunas'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeRole, setActiveRole] = useState('admin_sarpras');
  const [backendOk, setBackendOk] = useState(false);

  const [assets, setAssets] = useState(INITIAL_ASSETS);
  const [loans, setLoans] = useState(INITIAL_LOANS);
  const [assignments, setAssignments] = useState(INITIAL_ASSIGNMENTS);
  const [stocktakes, setStocktakes] = useState(INITIAL_STOCKTAKES);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [audits, setAudits] = useState([
    {
      id: 'log-1',
      aktor: 'Sistem Serverless',
      role_aktor: 'super_admin',
      aksi: 'MIGRASI_NO_DOCKER',
      entitas_id: 'app.syifanur.my.id',
      ringkasan: 'Backend aktif di Vercel Serverless + Supabase RLS',
      waktu: 'Baru saja'
    }
  ]);

  useEffect(() => {
    checkBackendHealth().then((h) => setBackendOk(Boolean(h && h.ok)));
    if (isSupabaseLive && supabase) {
      supabase.from('assets').select('*').order('created_at', { ascending: false }).then(({ data }) => {
        if (data && data.length > 0) setAssets(data);
      });
    }
  }, []);

  const pushAudit = (aksi, entitas_id, ringkasan) => {
    setAudits((prev) => [
      {
        id: String(Date.now()),
        aktor: activeRole.replace('_', ' ').toUpperCase(),
        role_aktor: activeRole,
        aksi,
        entitas_id,
        ringkasan,
        waktu: new Date().toLocaleTimeString('id-ID')
      },
      ...prev
    ]);
  };

  const handleAddAsset = async (newAsset) => {
    setAssets((prev) => [newAsset, ...prev]);
    pushAudit('CREATE_ASSET', newAsset.kode_aset, `Registrasi aset baru: ${newAsset.nama_aset}`);
    if (isSupabaseLive && supabase) {
      await fetch('/api/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create_asset', aktor: activeRole, role: activeRole, payload: newAsset })
      }).catch(() => {});
    }
  };

  const handleSoftDelete = async (assetId) => {
    const target = assets.find((a) => a.id === assetId);
    if (!target || target.status === 'Dipinjam') return;
    setAssets((prev) => prev.map((a) => (a.id === assetId ? { ...a, status: 'Nonaktif', is_active: false } : a)));
    pushAudit('SOFT_DELETE_ASSET', target.kode_aset, 'Dinonaktifkan via soft-delete (histori utuh)');
    if (isSupabaseLive && supabase) {
      await fetch('/api/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'soft_delete', aktor: activeRole, role: activeRole, payload: { id: assetId, kode_aset: target.kode_aset } })
      }).catch(() => {});
    }
  };

  const handleBorrow = (payload) => {
    const asset = assets.find((a) => a.id === payload.asset_id);
    if (!asset) return;
    setAssets((prev) => prev.map((a) => (a.id === asset.id ? { ...a, status: 'Dipinjam' } : a)));
    setLoans((prev) => [
      {
        id: String(Date.now()),
        asset_id: asset.id,
        kode_aset: asset.kode_aset,
        nama_aset: asset.nama_aset,
        ...payload,
        status_peminjaman: 'Dipinjam'
      },
      ...prev
    ]);
    pushAudit('PINJAM_ASET', asset.kode_aset, `Dipinjam oleh ${payload.peminjam_nama}`);
  };

  const handleReturn = (loanId) => {
    const loan = loans.find((l) => l.id === loanId);
    if (!loan) return;
    setLoans((prev) => prev.map((l) => (l.id === loanId ? { ...l, status_peminjaman: 'Dikembalikan' } : l)));
    setAssets((prev) => prev.map((a) => (a.id === loan.asset_id ? { ...a, status: 'Tersedia' } : a)));
    pushAudit('KEMBALI_ASET', loan.kode_aset, `Dikembalikan oleh ${loan.peminjam_nama}`);
  };

  const handleMutate = (payload) => {
    const asset = assets.find((a) => a.id === payload.asset_id);
    if (!asset) return;
    setAssignments((prev) => [
      {
        id: String(Date.now()),
        kode_aset: asset.kode_aset,
        lokasi_asal: asset.lokasi_aktif,
        lokasi_tujuan: payload.lokasi_tujuan,
        penanggung_jawab_baru: payload.penanggung_jawab_baru,
        alasan_mutasi: payload.alasan_mutasi,
        tanggal: new Date().toISOString().slice(0, 10)
      },
      ...prev
    ]);
    setAssets((prev) => prev.map((a) => (
      a.id === asset.id
        ? { ...a, lokasi_aktif: payload.lokasi_tujuan, unit_aktif: payload.unit_tujuan, penanggung_jawab: payload.penanggung_jawab_baru }
        : a
    )));
    pushAudit('MUTASI_ASET', asset.kode_aset, `Pindah ke ${payload.lokasi_tujuan}`);
  };

  const handleAddStocktake = (payload) => {
    const asset = assets.find((a) => a.id === payload.asset_id);
    if (!asset) return;
    const kodeSesi = `SO-${new Date().getFullYear()}-${String(stocktakes.length + 1).padStart(3, '0')}`;
    setStocktakes((prev) => [
      {
        id: String(Date.now()),
        kode_sesi: kodeSesi,
        kode_aset: asset.kode_aset,
        kondisi_aktual: payload.kondisi_aktual,
        status_temuan: payload.status_temuan,
        pemeriksa: activeRole,
        catatan_auditor: payload.catatan_auditor
      },
      ...prev
    ]);
    setAssets((prev) => prev.map((a) => (a.id === asset.id ? { ...a, kondisi: payload.kondisi_aktual } : a)));
    pushAudit('STOCK_OPNAME', asset.kode_aset, `${kodeSesi}: ${payload.status_temuan}`);
  };

  const handleCreateOrder = (newOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    pushAudit('WEBCRAFT_ORDER', newOrder.order_code, `Order baru: ${newOrder.klien_nama}`);
  };

  return (
    <DashboardLayout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      activeRole={activeRole}
      setActiveRole={setActiveRole}
      isLive={isSupabaseLive}
      backendOk={backendOk}
    >
      {activeTab === 'dashboard' && (
        <Dashboard assets={assets} loans={loans} audits={audits} orders={orders} onNavigate={setActiveTab} />
      )}
      {activeTab === 'aset' && (
        <DataAset assets={assets} activeRole={activeRole} onAddAsset={handleAddAsset} onSoftDelete={handleSoftDelete} />
      )}
      {activeTab === 'transaksi' && (
        <TransaksiMutasi
          assets={assets}
          loans={loans}
          assignments={assignments}
          activeRole={activeRole}
          onBorrow={handleBorrow}
          onReturn={handleReturn}
          onMutate={handleMutate}
        />
      )}
      {activeTab === 'opname' && (
        <StockOpnameAudit
          assets={assets}
          stocktakes={stocktakes}
          audits={audits}
          activeRole={activeRole}
          onAddStocktake={handleAddStocktake}
        />
      )}
      {activeTab === 'webcraft' && (
        <WebCraftPortal orders={orders} onCreateOrder={handleCreateOrder} />
      )}
    </DashboardLayout>
  );
}