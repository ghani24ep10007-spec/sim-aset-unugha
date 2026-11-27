import React, { useState } from 'react';
import { Send } from 'lucide-react';

export default function Peminjaman({ assets, loans, onRequestLoan, onApproveLoan }) {
  const availableAssets = assets.filter((a) => a.status === 'Tersedia');
  const [assetId, setAssetId] = useState('');
  const [peminjam, setPeminjam] = useState('');
  const [kembali, setKembali] = useState('');
  const [keperluan, setKeperluan] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!assetId || !peminjam.trim() || !kembali || !keperluan.trim()) return;
    await onRequestLoan({
      asset_id: assetId,
      peminjam_nama: peminjam.trim(),
      tanggal_kembali_rencana: kembali,
      keperluan: keperluan.trim(),
    });
    setAssetId('');
    setPeminjam('');
    setKembali('');
    setKeperluan('');
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Form Pengajuan Peminjaman Aset (FR-03 &amp; FR-04)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={assetId}
            onChange={(e) => setAssetId(e.target.value)}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="">-- Pilih Aset Tersedia --</option>
            {availableAssets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.kode_aset} — {a.nama_aset}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Nama Dosen / Staf Peminjam"
            value={peminjam}
            onChange={(e) => setPeminjam(e.target.value)}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="date"
            value={kembali}
            onChange={(e) => setKembali(e.target.value)}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Keperluan kegiatan"
            value={keperluan}
            onChange={(e) => setKeperluan(e.target.value)}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
        >
          <Send className="w-4 h-4" /> Ajukan Peminjaman
        </button>
      </form>

      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-base font-semibold text-slate-900 mb-3">Antrean &amp; Riwayat Peminjaman</h2>
        {loans.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada transaksi peminjaman.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="py-2 pr-3">Peminjam</th>
                  <th className="py-2 pr-3">Aset</th>
                  <th className="py-2 pr-3">Est. Kembali</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Aksi Admin Sarpras</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loans.map((l) => (
                  <tr key={l.id}>
                    <td className="py-3 pr-3 font-medium">{l.peminjam_nama}</td>
                    <td className="py-3 pr-3 text-xs">{l.asset_label || l.asset_id}</td>
                    <td className="py-3 pr-3 text-xs">{l.tanggal_kembali_rencana}</td>
                    <td className="py-3 pr-3 text-xs font-semibold text-emerald-800">{l.status_peminjaman}</td>
                    <td className="py-3">
                      {l.status_peminjaman === 'Menunggu Persetujuan' && (
                        <button
                          onClick={() => onApproveLoan(l)}
                          className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1 rounded-md cursor-pointer"
                        >
                          Setujui
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}