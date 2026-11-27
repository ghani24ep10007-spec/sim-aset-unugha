import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Dashboard from './pages/Dashboard';
import DataAset from './pages/DataAset';
import Peminjaman from './pages/Peminjaman';
import AuditOpname from './pages/AuditOpname';
import JasaPortal from './pages/JasaPortal';
import { supabase, isSupabaseConfigured } from './services/supabaseClient';
import { SAMPLE_ASSETS, SAMPLE_ORDERS } from './utils/formatters';

export default function App() {
  const [assets, setAssets] = useState(SAMPLE_ASSETS);
  const [loans, setLoans] = useState([]);
  const [orders, setOrders] = useState(SAMPLE_ORDERS);
  const [logs, setLogs] = useState([]);

  const addAuditLog = async (action, entityType, entityId, detail) => {
    const entry = { action, entity_type: entityType, entity_id: String(entityId), detail, event_at: new Date().toISOString() };
    setLogs((prev) => [entry, ...prev]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('audit_logs').insert([{ action, entity_type: entityType, entity_id: String(entityId), detail }]);
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    (async () => {
      const [aRes, lRes, oRes, logRes] = await Promise.all([
        supabase.from('assets').select('*').order('created_at', { ascending: false }),
        supabase.from('loans').select('*').order('created_at', { ascending: false }),
        supabase.from('portal_orders').select('*').order('created_at', { ascending: false }),
        supabase.from('audit_logs').select('*').order('log_id', { ascending: false }).limit(25),
      ]);
      if (aRes.data?.length) setAssets(aRes.data);
      if (lRes.data) setLoans(lRes.data);
      if (oRes.data?.length) setOrders(oRes.data);
      if (logRes.data) setLogs(logRes.data);
    })();
  }, []);

  const handleAddAsset = async (newAsset) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('assets').insert([newAsset]).select().single();
      if (!error && data) {
        setAssets((prev) => [data, ...prev]);
        addAuditLog('REGISTRASI_ASET', 'assets', data.kode_aset, `Menambah aset ${data.kode_aset} — ${data.nama_aset}`);
        return;
      }
    }
    const local = { ...newAsset, id: `local-${Date.now()}` };
    setAssets((prev) => [local, ...prev]);
    addAuditLog('REGISTRASI_ASET', 'assets', local.kode_aset, `Menambah aset ${local.kode_aset} — ${local.nama_aset}`);
  };

  const handleSoftDeleteAsset = async (asset) => {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('assets').update({ status: 'Dihapus', is_active: false }).eq('id', asset.id);
    }
    setAssets((prev) => prev.map((a) => (a.id === asset.id ? { ...a, status: 'Dihapus', is_active: false } : a)));
    addAuditLog('PENGHAPUSAN_SOFT', 'assets', asset.kode_aset, `Menonaktifkan ${asset.kode_aset} (histori tetap tersimpan)`);
  };

  const handleRequestLoan = async (payload) => {
    const target = assets.find((a) => String(a.id) === String(payload.asset_id));
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('loans').insert([{ ...payload, status_peminjaman: 'Menunggu Persetujuan' }]).select().single();
      if (!error && data) {
        await supabase.from('assets').update({ status: 'Menunggu Persetujuan' }).eq('id', payload.asset_id);
        setLoans((prev) => [{ ...data, asset_label: target?.nama_aset }, ...prev]);
        setAssets((prev) => prev.map((a) => (a.id === payload.asset_id ? { ...a, status: 'Menunggu Persetujuan' } : a)));
        addAuditLog('PENGAJUAN_PINJAM', 'loans', data.id, `${payload.peminjam_nama} mengajukan ${target?.kode_aset}`);
        return;
      }
    }
    const localLoan = { ...payload, id: `loan-${Date.now()}`, status_peminjaman: 'Menunggu Persetujuan', asset_label: target?.nama_aset };
    setLoans((prev) => [localLoan, ...prev]);
    setAssets((prev) => prev.map((a) => (a.id === payload.asset_id ? { ...a, status: 'Menunggu Persetujuan' } : a)));
    addAuditLog('PENGAJUAN_PINJAM', 'loans', localLoan.id, `${payload.peminjam_nama} mengajukan ${target?.kode_aset}`);
  };

  const handleApproveLoan = async (loan) => {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('loans').update({ status_peminjaman: 'Disetujui' }).eq('id', loan.id);
      await supabase.from('assets').update({ status: 'Dipinjam' }).eq('id', loan.asset_id);
    }
    setLoans((prev) => prev.map((l) => (l.id === loan.id ? { ...l, status_peminjaman: 'Disetujui' } : l)));
    setAssets((prev) => prev.map((a) => (a.id === loan.asset_id ? { ...a, status: 'Dipinjam' } : a)));
    addAuditLog('PERSETUJUAN_PINJAM', 'loans', loan.id, `Peminjaman ${loan.peminjam_nama} disetujui`);
  };

  const handleReturnLoan = async (loan) => {
    const today = new Date().toISOString().slice(0, 10);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('loans').update({ status_peminjaman: 'Dikembalikan', tanggal_kembali_aktual: today, kondisi_kembali: 'Baik' }).eq('id', loan.id);
      await supabase.from('assets').update({ status: 'Tersedia' }).eq('id', loan.asset_id);
    }
    setLoans((prev) => prev.map((l) => (l.id === loan.id ? { ...l, status_peminjaman: 'Dikembalikan', tanggal_kembali_aktual: today } : l)));
    setAssets((prev) => prev.map((a) => (a.id === loan.asset_id ? { ...a, status: 'Tersedia' } : a)));
    addAuditLog('PENGEMBALIAN_ASET', 'loans', loan.id, `Aset dikembalikan oleh ${loan.peminjam_nama}`);
  };

  const handleRecordOpname = (asset, result) => {
    addAuditLog('STOCK_OPNAME', 'assets', asset.kode_aset, `Opname ${asset.kode_aset}: ${result}`);
  };

  const handleAddOrder = async (newOrder) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('portal_orders').insert([newOrder]).select().single();
      if (!error && data) {
        setOrders((prev) => [data, ...prev]);
        addAuditLog('ORDER_JASA', 'portal_orders', data.order_code, `Order baru ${data.order_code} oleh ${data.client_name}`);
        return;
      }
    }
    const local = { ...newOrder, id: `ord-${Date.now()}` };
    setOrders((prev) => [local, ...prev]);
    addAuditLog('ORDER_JASA', 'portal_orders', local.order_code, `Order baru ${local.order_code} oleh ${local.client_name}`);
  };

  const handleAdvanceOrder = async (order) => {
    const nextProgress = Math.min(100, Number(order.progress) + 25);
    const nextStatus = nextProgress >= 100 ? 'Selesai (BAST Terbit)' : nextProgress >= 75 ? 'Review & Revisi Klien' : 'Pengembangan Backend & UI';
    const nextPay = nextProgress >= 100 ? 'Lunas' : 'DP Terverifikasi';
    if (isSupabaseConfigured && supabase) {
      await supabase.from('portal_orders').update({ progress: nextProgress, status: nextStatus, payment_status: nextPay }).eq('id', order.id);
    }
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, progress: nextProgress, status: nextStatus, payment_status: nextPay } : o)));
    addAuditLog('UPDATE_PROGRES_JASA', 'portal_orders', order.order_code, `Progres ${order.order_code} -> ${nextProgress}%`);
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
        <Navbar />
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard assets={assets} loans={loans} orders={orders} />} />
            <Route path="/aset" element={<DataAset assets={assets} onAddAsset={handleAddAsset} onSoftDeleteAsset={handleSoftDeleteAsset} />} />
            <Route path="/peminjaman" element={<Peminjaman assets={assets} loans={loans} onRequestLoan={handleRequestLoan} onApproveLoan={handleApproveLoan} onReturnLoan={handleReturnLoan} />} />
            <Route path="/audit" element={<AuditOpname assets={assets} logs={logs} onRecordOpname={handleRecordOpname} />} />
            <Route path="/jasa" element={<JasaPortal orders={orders} onAddOrder={handleAddOrder} onAdvanceOrder={handleAdvanceOrder} />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}