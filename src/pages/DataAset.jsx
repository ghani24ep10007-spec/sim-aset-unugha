import React, { useState, useMemo, useEffect } from 'react';
import { Search, Download, Plus, Archive, Filter, Eye, X, Printer } from 'lucide-react';
import QrBadgeSvg from '../components/QrBadgeSvg';
import { exportToCsv } from '../utils/csvExport';
import { generateAssetCode, formatRupiah } from '../utils/assetCode';

const STATUS_OPTIONS = ['Semua', 'Tersedia', 'Dipinjam', 'Dalam Pemeliharaan', 'Nonaktif'];

export default function DataAset({ assets, activeRole, initialQuery, dark, onAddAsset, onSoftDelete }) {
  const [query, setQuery] = useState(initialQuery || '');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [showForm, setShowForm] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [detailTab, setDetailTab] = useState('dokumen');
  useEffect(() => { if (initialQuery) setQuery(initialQuery); }, [initialQuery]);

  const [form, setForm] = useState({
    prefix: 'MMD', nama_aset: '', merk_spesifikasi: '',
    lokasi_aktif: 'Gedung Al-Ghazali R.201', unit_aktif: 'Prodi Sistem Informasi',
    penanggung_jawab: 'Admin Sarpras', kondisi: 'Baik', nilai_perolehan: 5000000
  });
  const canManage = ['admin_sarpras', 'pengelola_aset'].includes(activeRole);
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets.filter((a) => {
      const matchStatus = statusFilter === 'Semua' ? true : a.status === statusFilter;
      const matchQuery = !q || [a.kode_aset, a.nama_aset, a.merk_spesifikasi, a.lokasi_aktif, a.unit_aktif, a.penanggung_jawab].some((f) => String(f || '').toLowerCase().includes(q));
      return matchStatus && matchQuery;
    });
  }, [assets, query, statusFilter]);

  const handleExportCsv = () => {
    exportToCsv(`inventaris-unugha-${new Date().toISOString().slice(0, 10)}.csv`, filtered.map((a) => ({
      Kode_Aset: a.kode_aset, Nama_Aset: a.nama_aset, Spesifikasi: a.merk_spesifikasi,
      Lokasi: a.lokasi_aktif, Unit: a.unit_aktif, Penanggung_Jawab: a.penanggung_jawab,
      Kondisi: a.kondisi, Status: a.status, Nilai_Perolehan: a.nilai_perolehan, Aktif: a.is_active ? 'Ya' : 'Soft-Delete'
    })));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nama_aset.trim()) return;
    onAddAsset({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      kode_aset: generateAssetCode(form.prefix, assets),
      nama_aset: form.nama_aset.trim(),
      merk_spesifikasi: form.merk_spesifikasi.trim() || '-',
      lokasi_aktif: form.lokasi_aktif.trim(),
      unit_aktif: form.unit_aktif.trim(),
      penanggung_jawab: form.penanggung_jawab.trim(),
      kondisi: form.kondisi, status: 'Tersedia',
      nilai_perolehan: Number(form.nilai_perolehan || 0), is_active: true
    });
    setForm({ ...form, nama_aset: '', merk_spesifikasi: '' });
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold">Register &amp; Data Inventaris Aset UNUGHA</h2>
          <p className="text-xs text-slate-400">Pencarian real-time, filter status, stiker QR siap cetak, Export CSV, &amp; proteksi Soft-Delete.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleExportCsv} className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${boxCls}`}>
            <Download className="w-4 h-4 text-emerald-500" />Export CSV ({filtered.length})
          </button>
          {canManage && (
            <button type="button" onClick={() => setShowForm(!showForm)} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer">
              <Plus className="w-4 h-4" />Registrasi Aset Baru
            </button>
          )}
        </div>
      </div>

      {showForm && canManage && (
        <form onSubmit={handleSubmit} className={`border rounded-2xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 shadow-sm ${boxCls}`}>
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">Kategori Prefix *</label>
            <select value={form.prefix} onChange={(e) => setForm({ ...form, prefix: e.target.value })} className={`w-full rounded-xl border px-3 py-2 text-sm ${inpCls}`}>
              <option value="MMD">MMD - Multimedia &amp; Proyektor</option>
              <option value="TIK">TIK - Komputer &amp; Jaringan</option>
              <option value="LAB">LAB - Peralatan Laboratorium</option>
              <option value="RNG">RNG - Inventaris Ruang</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">Nama Aset *</label>
            <input required value={form.nama_aset} onChange={(e) => setForm({ ...form, nama_aset: e.target.value })} placeholder="Proyektor Epson EB-X500" className={`w-full rounded-xl border px-3 py-2 text-sm ${inpCls}`} />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">Merk / Spesifikasi</label>
            <input value={form.merk_spesifikasi} onChange={(e) => setForm({ ...form, merk_spesifikasi: e.target.value })} placeholder="3600 Lumens HDMI" className={`w-full rounded-xl border px-3 py-2 text-sm ${inpCls}`} />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">Lokasi Aktif *</label>
            <input value={form.lokasi_aktif} onChange={(e) => setForm({ ...form, lokasi_aktif: e.target.value })} className={`w-full rounded-xl border px-3 py-2 text-sm ${inpCls}`} />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">Unit Pengelola *</label>
            <input value={form.unit_aktif} onChange={(e) => setForm({ ...form, unit_aktif: e.target.value })} className={`w-full rounded-xl border px-3 py-2 text-sm ${inpCls}`} />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">Nilai Perolehan (Rp)</label>
            <input type="number" min="0" value={form.nilai_perolehan} onChange={(e) => setForm({ ...form, nilai_perolehan: e.target.value })} className={`w-full rounded-xl border px-3 py-2 text-sm ${inpCls}`} />
          </div>
          <div className="md:col-span-3 flex items-center justify-between pt-3 border-t border-slate-500/20">
            <span className="text-xs font-mono font-bold text-emerald-500">Kode Permanen: {generateAssetCode(form.prefix, assets)}</span>
            <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer">Simpan ke Register</button>
          </div>
        </form>
      )}

      <div className={`rounded-2xl border p-4 space-y-4 shadow-sm ${boxCls}`}>
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari kode UGH-..., nama aset, lokasi, unit, atau PJ..." className={`w-full pl-9 pr-3 py-2 rounded-xl border text-sm focus:border-emerald-500 focus:outline-none ${inpCls}`} />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <Filter className="w-4 h-4 text-slate-400 mr-1" />
            {STATUS_OPTIONS.map((st) => (
              <button key={st} type="button" onClick={() => setStatusFilter(st)} className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${statusFilter === st ? 'bg-emerald-600 text-white' : dark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{st}</button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className={`border-b ${dark ? 'border-slate-800 bg-slate-950 text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-500'}`}>
                <th className="p-3">Kode Permanen</th><th className="p-3">Nama Aset &amp; Spesifikasi</th><th className="p-3">Lokasi &amp; Unit</th><th className="p-3">Status</th><th className="p-3">Nilai Buku</th><th className="p-3 text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-500/15">
              {filtered.map((a) => (
                <tr key={a.id} className={!a.is_active ? 'opacity-60' : ''}>
                  <td className="p-3 font-mono font-bold text-emerald-500 whitespace-nowrap">{a.kode_aset}</td>
                  <td className="p-3"><div className="font-bold">{a.nama_aset}</div><div className="text-slate-400">{a.merk_spesifikasi}</div></td>
                  <td className="p-3"><div className="font-medium">{a.lokasi_aktif}</div><div className="text-slate-400">{a.unit_aktif} ({a.penanggung_jawab})</div></td>
                  <td className="p-3">
                    <span className={`px-2.5 py-1 rounded-full font-bold ${
                      a.status === 'Tersedia' ? 'bg-emerald-500/15 text-emerald-500' :
                      a.status === 'Dipinjam' ? 'bg-amber-500/15 text-amber-500' :
                      a.status === 'Dalam Pemeliharaan' ? 'bg-rose-500/15 text-rose-500' : 'bg-slate-500/20 text-slate-400'
                    }`}>{a.status}</span>
                  </td>
                  <td className="p-3 whitespace-nowrap font-bold tabular-nums">{formatRupiah(a.nilai_perolehan)}</td>
                  <td className="p-3 text-right whitespace-nowrap space-x-1.5">
                    <button type="button" onClick={() => { setSelectedAsset(a); setDetailTab('dokumen'); }} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-500 font-bold cursor-pointer"><Eye className="w-3.5 h-3.5" />QR &amp; Detail</button>
                    {canManage && a.is_active && a.status !== 'Dipinjam' && (
                      <button type="button" onClick={() => onSoftDelete(a.id)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 font-bold cursor-pointer"><Archive className="w-3.5 h-3.5" />Soft-Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedAsset && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div><span className="font-mono text-xs font-bold text-emerald-700">{selectedAsset.kode_aset}</span><h3 className="text-lg font-extrabold">{selectedAsset.nama_aset}</h3></div>
              <button type="button" onClick={() => setSelectedAsset(null)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"><X className="w-5 h-5 text-slate-500" /></button>
            </div>
            <div className="flex gap-2 border-b border-slate-200 pb-2 text-xs">
              {['keuangan', 'riwayat', 'dokumen'].map((t) => (
                <button key={t} type="button" onClick={() => setDetailTab(t)} className={`px-3 py-1.5 rounded-lg font-bold capitalize cursor-pointer ${detailTab === t ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600'}`}>Tab {t}</button>
              ))}
            </div>
            {detailTab === 'keuangan' && (
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200"><div className="text-slate-500">Nilai Perolehan</div><div className="font-extrabold text-sm mt-1">{formatRupiah(selectedAsset.nilai_perolehan)}</div></div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200"><div className="text-slate-500">Nilai Buku (Garis Lurus 5 Thn)</div><div className="font-extrabold text-emerald-700 text-sm mt-1">{formatRupiah(selectedAsset.nilai_perolehan * 0.8)}</div></div>
              </div>
            )}
            {detailTab === 'riwayat' && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
                <div>Status Aktif: <strong>{selectedAsset.status}</strong> | Kondisi: <strong>{selectedAsset.kondisi}</strong></div>
                <div>Lokasi: <strong>{selectedAsset.lokasi_aktif}</strong> ({selectedAsset.unit_aktif})</div>
                <div>Proteksi Audit: <strong>Anti Hard-Delete Trigger SQL UNUGHA</strong></div>
              </div>
            )}
            {detailTab === 'dokumen' && (
              <div className="space-y-3">
                <QrBadgeSvg code={selectedAsset.kode_aset} />
                <div className="flex items-center justify-between text-xs pt-2">
                  <span className="text-slate-500">BAST: <strong className="font-mono text-slate-800">BAST-{selectedAsset.kode_aset}.pdf</strong></span>
                  <button type="button" onClick={() => window.print()} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold flex items-center gap-1.5 cursor-pointer"><Printer className="w-3.5 h-3.5" />Cetak Stiker QR</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}