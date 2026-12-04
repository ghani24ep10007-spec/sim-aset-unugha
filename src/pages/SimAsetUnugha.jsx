import React, { useState, useMemo } from 'react';
import { Search, Download, Plus, Archive, Eye, X, Printer } from 'lucide-react';
import QrBadgeSvg from '../components/QrBadgeSvg';
import { exportToCsv } from '../utils/csvExport';
import { generateAssetCode, formatMoney } from '../utils/assetCode';

export default function SimAsetUnugha({ assets, activeRole, dark, currency, onAddAsset, onSoftDelete }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [form, setForm] = useState({ prefix: 'MMD', nama_aset: '', lokasi_aktif: 'Gedung Al-Ghazali R.201', nilai_perolehan: 6500000 });
  const canManage = activeRole !== 'klien_portal';
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  const filtered = useMemo(() => assets.filter((a) => (statusFilter === 'Semua' || a.status === statusFilter) && (!query.trim() || [a.kode_aset, a.nama_aset, a.lokasi_aktif].some((v) => String(v || '').toLowerCase().includes(query.toLowerCase())))), [assets, query, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 text-[10px] font-bold">CLEAN ARCHITECTURE UNUGHA | STRICT RLS</span><h2 className="text-xl font-extrabold mt-1">SIM-ASET UNUGHA Cilacap</h2></div>
        <button type="button" onClick={() => exportToCsv('sim-aset-unugha.csv', filtered)} className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"><Download className="w-4 h-4" />Export CSV ({filtered.length})</button>
      </div>
      {canManage && (
        <form onSubmit={(e) => { e.preventDefault(); if (!form.nama_aset.trim()) return; onAddAsset({ id: String(Date.now()), kode_aset: generateAssetCode(form.prefix, assets), nama_aset: form.nama_aset.trim(), lokasi_aktif: form.lokasi_aktif, status: 'Tersedia', nilai_perolehan: Number(form.nilai_perolehan || 0), is_active: true }); setForm({ ...form, nama_aset: '' }); }} className={`rounded-2xl border p-4 grid grid-cols-1 md:grid-cols-5 gap-3 ${boxCls}`}>
          <select value={form.prefix} onChange={(e) => setForm({ ...form, prefix: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`}><option value="MMD">MMD - Multimedia</option><option value="TIK">TIK - IT/Network</option><option value="LAB">LAB - Lab</option></select>
          <input required placeholder="Nama Aset Baru *" value={form.nama_aset} onChange={(e) => setForm({ ...form, nama_aset: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
          <input value={form.lokasi_aktif} onChange={(e) => setForm({ ...form, lokasi_aktif: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
          <input type="number" min="0" value={form.nilai_perolehan} onChange={(e) => setForm({ ...form, nilai_perolehan: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
          <button type="submit" className="rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer py-2"><Plus className="w-4 h-4" />Registrasi</button>
        </form>
      )}
      <div className={`rounded-2xl border p-4 space-y-3 ${boxCls}`}>
        <div className="flex flex-wrap gap-2 justify-between">
          <div className="relative flex-1 min-w-[200px]"><Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari kode UGH-... atau nama aset..." className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs ${inpCls}`} /></div>
          <div className="flex gap-1.5 flex-wrap">{['Semua', 'Tersedia', 'Dipinjam', 'Nonaktif'].map((s) => <button key={s} type="button" onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${statusFilter === s ? 'bg-emerald-600 text-white' : 'bg-slate-500/15 text-slate-400'}`}>{s}</button>)}</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead><tr className="border-b border-slate-500/20 text-slate-400"><th className="p-2.5">Kode Permanen</th><th className="p-2.5">Nama Aset</th><th className="p-2.5">Lokasi</th><th className="p-2.5">Status</th><th className="p-2.5">Nilai</th><th className="p-2.5 text-right">Aksi</th></tr></thead>
            <tbody className="divide-y divide-slate-500/15">
              {filtered.map((a) => (
                <tr key={a.id} className={!a.is_active ? 'opacity-60' : ''}>
                  <td className="p-2.5 font-mono font-bold text-emerald-500">{a.kode_aset}</td>
                  <td className="p-2.5 font-bold">{a.nama_aset}</td>
                  <td className="p-2.5 text-slate-400">{a.lokasi_aktif}</td>
                  <td className="p-2.5"><span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 font-bold">{a.status}</span></td>
                  <td className="p-2.5 tabular-nums font-bold">{formatMoney(a.nilai_perolehan, currency)}</td>
                  <td className="p-2.5 text-right space-x-1.5 whitespace-nowrap">
                    <button type="button" onClick={() => setSelectedAsset(a)} className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-500 font-bold cursor-pointer"><Eye className="w-3.5 h-3.5 inline mr-1" />QR</button>
                    {canManage && a.is_active && a.status !== 'Dipinjam' && <button type="button" onClick={() => onSoftDelete(a.id)} className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-500 font-bold cursor-pointer"><Archive className="w-3.5 h-3.5 inline mr-1" />Soft-Del</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {selectedAsset && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-fade-up">
            <div className="flex justify-between items-center"><h3 className="font-extrabold">{selectedAsset.nama_aset}</h3><button type="button" onClick={() => setSelectedAsset(null)} className="cursor-pointer"><X className="w-5 h-5" /></button></div>
            <QrBadgeSvg code={selectedAsset.kode_aset} />
            <button type="button" onClick={() => window.print()} className="w-full py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"><Printer className="w-4 h-4" />Cetak Stiker QR</button>
          </div>
        </div>
      )}
    </div>
  );
}