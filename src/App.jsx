import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Dashboard from './pages/Dashboard';
import DataAset from './pages/DataAset';
import Peminjaman from './pages/Peminjaman';
import { supabase, isSupabaseConfigured } from './services/supabaseClient';
import { SAMPLE_ASSETS } from './utils/formatters';

export default function App() {
  const [assets, setAssets] = useState(SAMPLE_ASSETS);
  const [loans, setLoans] = useState([]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    (async () => {
      const { data: assetData } = await supabase
        .from('assets')
        .select('*')
        .order('created_at', { ascending: false });
      if (assetData && assetData.length > 0) setAssets(assetData);

      const { data: loanData } = await supabase
        .from('loans')
        .select('*')
        .order('created_at', { ascending: false });
      if (loanData) setLoans(loanData);
    })();
  }, []);

  const handleAddAsset = async (newAsset) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('assets').insert([newAsset]).select().single();
      if (!error && data) {
        setAssets((prev) => [data, ...prev]);
        return;
      }
    }
    setAssets((prev) => [{ ...newAsset, id: `local-${Date.now()}` }, ...prev]);
  };

  const handleRequestLoan = async (payload) => {
    const target = assets.find((a) => String(a.id) === String(payload.asset_id));
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('loans')
        .insert([{ ...payload, status_peminjaman: 'Menunggu Persetujuan' }])
        .select()
        .single();
      if (!error && data) {
        await supabase.from('assets').update({ status: 'Menunggu Persetujuan' }).eq('id', payload.asset_id);
        setLoans((prev) => [{ ...data, asset_label: target?.nama_aset }, ...prev]);
        setAssets((prev) =>
          prev.map((a) => (a.id === payload.asset_id ? { ...a, status: 'Menunggu Persetujuan' } : a))
        );
        return;
      }
    }
    setLoans((prev) => [
      { ...payload, id: `loan-${Date.now()}`, status_peminjaman: 'Menunggu Persetujuan', asset_label: target?.nama_aset },
      ...prev,
    ]);
    setAssets((prev) =>
      prev.map((a) => (a.id === payload.asset_id ? { ...a, status: 'Menunggu Persetujuan' } : a))
    );
  };

  const handleApproveLoan = async (loan) => {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('loans').update({ status_peminjaman: 'Disetujui' }).eq('id', loan.id);
      await supabase.from('assets').update({ status: 'Dipinjam' }).eq('id', loan.asset_id);
    }
    setLoans((prev) =>
      prev.map((l) => (l.id === loan.id ? { ...l, status_peminjaman: 'Disetujui' } : l))
    );
    setAssets((prev) =>
      prev.map((a) => (a.id === loan.asset_id ? { ...a, status: 'Dipinjam' } : a))
    );
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
        <Navbar />
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard assets={assets} loans={loans} />} />
            <Route path="/aset" element={<DataAset assets={assets} onAddAsset={handleAddAsset} />} />
            <Route
              path="/peminjaman"
              element={
                <Peminjaman
                  assets={assets}
                  loans={loans}
                  onRequestLoan={handleRequestLoan}
                  onApproveLoan={handleApproveLoan}
                />
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}