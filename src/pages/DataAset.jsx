import React, { useState, useMemo } from 'react';
import { Search, Download, Plus, Archive, Filter } from 'lucide-react';
import { exportToCsv } from '../utils/csvExport';
import { generateAssetCode, formatRupiah } from '../utils/assetCode';

const STATUS_OPTIONS = ['Semua', 'Tersedia', 'Dipinjam', 'Dalam Pemeliharaan', 'Nonaktif'];

export default function DataAset({ assets, activeRole, onAddAsset, onSoftDelete }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    prefix: 'MMD',
    nama_aset: '',
    merk_spesifikasi: '',
    lokasi_aktif: 'Gedung Al-Ghazali R.201',
    unit_aktif: 'Prodi Sistem Informasi',
    penanggung_jawab: 'Admin Sarpras',
    kondisi: 'Baik',
    nilai_perolehan: 5000000
  });

  const canManage = ['admin_sarpras', 'pengelola_aset'].includes(activeRole);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets.filter((a) => {
      const matchStatus = statusFilter === 'Semua' ? true : a.status === statusFilter;
      const matchQuery = !q || [
        a.kode_aset,
        a.nama_aset,
        a.merk_spesifikasi,
        a.lokasi_aktif,
        a.unit_aktif,
        a.penanggung_jawab
      ].some((field) => String(field || '').toLowerCase().includes(q));
      return matchStatus && matchQuery;
    });
  }, [assets, query, statusFilter]);

  const handleExportCsv = () => {
    const exportRows = filtered.map((a) => ({
      Kode_Aset: a.kode_aset,
      Nama_Aset: a.nama_aset,
      Spesifikasi: a.merk_spesifikasi,
      Lokasi: a.lokasi_aktif,
      Unit: a.unit_aktif,
      Penanggung_Jawab: a.penanggung_jawab,
      Kondisi: a.kondisi,
      Status: a.status,
      Nilai_Perolehan: a.nilai_perolehan,
      Aktif: a.is_active ? 'Ya' : 'Tidak (Soft-Delete)'
    }));
    const stamp = new Date().toISOString().slice(0, 10);
    exportToCsv(`inventaris-unugha-${statusFilter.toLowerCase().replace(/\s+/g, '-')}-${stamp}.csv`, exportRows);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nama_aset.trim()) return;
    const kode = generateAssetCode(form.prefix, assets);
    onAddAsset({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      kode_aset: kode,
      nama_aset: form.nama_aset.trim(),
      merk_spesifikasi: form.merk_spesifikasi.trim() || '-',
      lokasi_aktif: form.lokasi_aktif.trim(),
      unit_aktif: form.unit_aktif.trim(),
      penanggung_jawab: form.penanggung_jawab.trim(),
      kondisi: form.kondisi,
      status: 'Tersedia',
      nilai_perolehan: Number(form.nilai_perolehan || 0),
      is_active: true
    });
    setForm({ ...form, nama_aset: '', merk_spesifikasi: '' });
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Register &amp; Data Inventaris Aset UNUGHA</h2>
          <p className="text-xs text-slate-500">
            Pencarian real-time, filter status siklus hidup, ekspor CSV inventaris aktif, dan proteksi soft-delete.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-700" />
            Export CSV ({filtered.length})
          </button>
          {canManage && (
            <button
              type="button"
              onClick={() => setShowForm(!showForm)}
              className="px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Registrasi Aset Baru
            </button>
          )}
        </div>
      </div>

      {showForm && canManage && (
        <form onSubmit={handleSubmit} className="bg-white border border-emerald-200 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 shadow-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori Prefix (Kode Otomatis)</label>
            <select
              value={form.prefix}
              onChange={(e) => setForm({ ...form, prefix: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="MMD">MMD - Multimedia &amp; Proyektor</option>
              <option value="TIK">TIK - Komputer &amp; Jaringan</option>
              <option value="LAB">LAB - Peralatan Laboratorium</option>
              <option value="RNG">RNG - Inventaris Ruang</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Aset</label>
            <input
              required
              value={form.nama_aset}
              onChange={(e) => setForm({ ...form, nama_aset: e.target.value })}
              placeholder="Contoh: Proyektor Epson EB-X500"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Merk / Spesifikasi</label>
            <input
              value={form.merk_spesifikasi}
              onChange={(e) => setForm({ ...form, merk_spesifikasi: e.target.value })}
              placeholder="3600 Lumens HDMI"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Lokasi Aktif</label>
            <input
              value={form.lokasi_aktif}
              onChange={(e) => setForm({ ...form, lokasi_aktif: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Unit &amp; Penanggung Jawab</label>
            <input
              value={form.unit_aktif}
              onChange={(e) => setForm({ ...form, unit_aktif: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nilai Perolehan (Rp)</label>
            <input
              type="number"
              min="0"
              value={form.nilai_perolehan}
              onChange={(e) => setForm({ ...form, nilai_perolehan: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-3 flex items-center justify-between pt-2 border-t border-slate-100">
            <span className="text-xs text-emerald-700 font-mono">
              Preview Kode Permanen: {generateAssetCode(form.prefix, assets)}
            </span>
            <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-semibold cursor-pointer">
              Simpan Aset Permanen
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kode UGH-..., nama aset, lokasi, unit, atau penanggung jawab..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <Filter className="w-4 h-4 text-slate-400 mr-1" />
            {STATUS_OPTIONS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  statusFilter === st
                    ? 'bg-emerald-800 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 bg-slate-50">
                <th className="p-3">Kode Permanen</th>
                <th className="p-3">Nama Aset &amp; Spesifikasi</th>
                <th className="p-3">Lokasi &amp; Unit</th>
                <th className="p-3">Kondisi</th>
                <th className="p-3">Status</th>
                <th className="p-3">Nilai</th>
                <th className="p-3 text-right">Aksi (RLS)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((a) => (
                <tr key={a.id} className={!a.is_active ? 'bg-slate-50/70 opacity-70' : 'hover:bg-slate-50'}>
                  <td className="p-3 font-mono font-bold text-emerald-800 whitespace-nowrap">{a.kode_aset}</td>
                  <td className="p-3">
                    <div className="font-semibold text-slate-900">{a.nama_aset}</div>
                    <div className="text-slate-500">{a.merk_spesifikasi}</div>
                  </td>
                  <td className="p-3">
                    <div className="font-medium text-slate-800">{a.lokasi_aktif}</div>
                    <div className="text-slate-500">{a.unit_aktif} ({a.penanggung_jawab})</div>
                  </td>
                  <td className="p-3">{a.kondisi}</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-1 rounded-full font-semibold ${
                      a.status === 'Tersedia' ? 'bg-emerald-100 text-emerald-800' :
                      a.status === 'Dipinjam' ? 'bg-amber-100 text-amber-800' :
                      a.status === 'Dalam Pemeliharaan' ? 'bg-rose-100 text-rose-800' :
                      'bg-slate-200 text-slate-700'
                    }`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="p-3 whitespace-nowrap font-medium">{formatRupiah(a.nilai_perolehan)}</td>
                  <td className="p-3 text-right">
                    {canManage && a.is_active && a.status !== 'Dipinjam' ? (
                      <button
                        type="button"
                        onClick={() => onSoftDelete(a.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 font-semibold cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        Nonaktifkan
                      </button>
                    ) : (
                      <span className="text-slate-400">
                        {a.status === 'Dipinjam' ? 'Terkunci (Dipinjam)' : !a.is_active ? 'Arsip Soft-Delete' : 'Read-Only'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="7" className="p-6 text-center text-slate-400">
                    Tidak ada aset yang cocok dengan filter pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}