import React, { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { formatRupiah, generateKodeAset } from '../utils/formatters';

export default function DataAset({ assets, onAddAsset }) {
  const [query, setQuery] = useState('');
  const [nama, setNama] = useState('');
  const [prefix, setPrefix] = useState('TIK');
  const [spek, setSpek] = useState('');
  const [nilai, setNilai] = useState('');

  const filtered = assets.filter(
    (a) =>
      a.nama_aset.toLowerCase().includes(query.toLowerCase()) ||
      a.kode_aset.toLowerCase().includes(query.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nama.trim()) return;
    await onAddAsset({
      kode_aset: generateKodeAset(prefix, assets.length + 1),
      nama_aset: nama.trim(),
      merk_spesifikasi: spek.trim() || '-',
      kondisi: 'Baik',
      status: 'Tersedia',
      nilai_perolehan: Number(nilai || 0),
    });
    setNama('');
    setSpek('');
    setNilai('');
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Registrasi Aset Baru (FR-02 &amp; Kode Unik Permanen)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="TIK">TIK — Komputer &amp; Jaringan</option>
            <option value="MMD">MMD — Multimedia</option>
            <option value="LAB">LAB — Laboratorium</option>
            <option value="RNG">RNG — Ruang &amp; Fasilitas</option>
          </select>
          <input
            type="text"
            placeholder="Nama Aset (wajib)"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Merk / Spesifikasi"
            value={spek}
            onChange={(e) => setSpek(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="Nilai Perolehan (Rp)"
            value={nilai}
            onChange={(e) => setNilai(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Simpan Aset
        </button>
      </form>

      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <h2 className="text-base font-semibold text-slate-900">Register Inventaris Aset</h2>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari kode / nama aset..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 border border-slate-300 rounded-lg text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                <th className="py-2 pr-3">Kode Aset</th>
                <th className="py-2 pr-3">Nama &amp; Spesifikasi</th>
                <th className="py-2 pr-3">Kondisi</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Nilai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((a) => (
                <tr key={a.id}>
                  <td className="py-3 pr-3 font-mono text-xs font-semibold text-emerald-900">{a.kode_aset}</td>
                  <td className="py-3 pr-3">
                    <div className="font-medium text-slate-900">{a.nama_aset}</div>
                    <div className="text-xs text-slate-500">{a.merk_spesifikasi}</div>
                  </td>
                  <td className="py-3 pr-3 text-xs">{a.kondisi}</td>
                  <td className="py-3 pr-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {a.status}
                    </span>
                  </td>
                  <td className="py-3 text-xs font-medium">{formatRupiah(a.nilai_perolehan)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}