import React, { useState } from 'react';
import { ArrowRightLeft, RotateCcw, MapPin } from 'lucide-react';

export default function TransaksiMutasi({ assets, loans, assignments, activeRole, dark, onBorrow, onReturn, onMutate }) {
  const availableAssets = assets.filter((a) => a.is_active && a.status === 'Tersedia');
  const activeAssets = assets.filter((a) => a.is_active);
  const canApprove = ['admin_sarpras', 'pengelola_aset'].includes(activeRole);
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  const [loanForm, setLoanForm] = useState({ asset_id: availableAssets[0]?.id || '', peminjam_nama: '', unit_peminjam: 'Prodi Sistem Informasi', tanggal_kembali_rencana: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10), keperluan: '' });
  const [mutForm, setMutForm] = useState({ asset_id: activeAssets[0]?.id || '', lokasi_tujuan: 'Lab Komputer Terpadu Lt.2', unit_tujuan: 'Fakultas Matematika & Ilmu Komputer', penanggung_jawab_baru: 'Kepala Lab SI', alasan_mutasi: '' });

  const submitLoan = (e) => {
    e.preventDefault();
    const targetId = loanForm.asset_id || availableAssets[0]?.id;
    if (!targetId || !loanForm.peminjam_nama.trim()) return;
    onBorrow({ ...loanForm, asset_id: targetId });
    setLoanForm({ ...loanForm, peminjam_nama: '', keperluan: '' });
  };
  const submitMutation = (e) => {
    e.preventDefault();
    const targetId = mutForm.asset_id || activeAssets[0]?.id;
    if (!targetId || !mutForm.lokasi_tujuan.trim()) return;
    onMutate({ ...mutForm, asset_id: targetId });
    setMutForm({ ...mutForm, alasan_mutasi: '' });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={submitLoan} className={`rounded-2xl border p-5 space-y-3 shadow-sm ${boxCls}`}>
          <h3 className="font-bold flex items-center gap-2 text-sm"><ArrowRightLeft className="w-4 h-4 text-emerald-500" />Peminjaman Aset Kampus</h3>
          <select value={loanForm.asset_id} onChange={(e) => setLoanForm({ ...loanForm, asset_id: e.target.value })} className={`w-full rounded-xl border px-3 py-2 text-sm ${inpCls}`}>
            {availableAssets.length === 0 && <option value="">Semua aset sedang dipinjam</option>}
            {availableAssets.map((a) => <option key={a.id} value={a.id}>{a.kode_aset} - {a.nama_aset}</option>)}
          </select>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required placeholder="Nama Peminjam" value={loanForm.peminjam_nama} onChange={(e) => setLoanForm({ ...loanForm, peminjam_nama: e.target.value })} className={`rounded-xl border px-3 py-2 text-sm ${inpCls}`} />
            <input type="date" value={loanForm.tanggal_kembali_rencana} onChange={(e) => setLoanForm({ ...loanForm, tanggal_kembali_rencana: e.target.value })} className={`rounded-xl border px-3 py-2 text-sm ${inpCls}`} />
          </div>
          <input required placeholder="Keperluan peminjaman" value={loanForm.keperluan} onChange={(e) => setLoanForm({ ...loanForm, keperluan: e.target.value })} className={`w-full rounded-xl border px-3 py-2 text-sm ${inpCls}`} />
          <button type="submit" disabled={availableAssets.length === 0} className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-600 text-white text-xs font-bold cursor-pointer">Catat Peminjaman &amp; Kunci Status</button>
        </form>

        <form onSubmit={submitMutation} className={`rounded-2xl border p-5 space-y-3 shadow-sm ${boxCls}`}>
          <h3 className="font-bold flex items-center gap-2 text-sm"><MapPin className="w-4 h-4 text-teal-500" />Mutasi Lokasi &amp; Penanggung Jawab</h3>
          <select value={mutForm.asset_id} onChange={(e) => setMutForm({ ...mutForm, asset_id: e.target.value })} className={`w-full rounded-xl border px-3 py-2 text-sm ${inpCls}`}>
            {activeAssets.map((a) => <option key={a.id} value={a.id}>{a.kode_aset} ({a.lokasi_aktif})</option>)}
          </select>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required placeholder="Lokasi Tujuan Baru" value={mutForm.lokasi_tujuan} onChange={(e) => setMutForm({ ...mutForm, lokasi_tujuan: e.target.value })} className={`rounded-xl border px-3 py-2 text-sm ${inpCls}`} />
            <input required placeholder="Penanggung Jawab Baru" value={mutForm.penanggung_jawab_baru} onChange={(e) => setMutForm({ ...mutForm, penanggung_jawab_baru: e.target.value })} className={`rounded-xl border px-3 py-2 text-sm ${inpCls}`} />
          </div>
          <input required placeholder="Nomor Berita Acara / Alasan Mutasi" value={mutForm.alasan_mutasi} onChange={(e) => setMutForm({ ...mutForm, alasan_mutasi: e.target.value })} className={`w-full rounded-xl border px-3 py-2 text-sm ${inpCls}`} />
          <button type="submit" disabled={!canApprove} className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:bg-slate-600 text-white text-xs font-bold cursor-pointer">
            {canApprove ? 'Eksekusi Mutasi & Catat Histori' : 'Khusus Admin Sarpras / Pengelola Aset'}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`rounded-2xl border p-5 shadow-sm space-y-2.5 text-xs ${boxCls}`}>
          <h4 className="font-bold text-sm mb-2">Daftar Peminjaman ({loans.length})</h4>
          {loans.map((l) => (
            <div key={l.id} className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${dark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div>
                <div className="font-bold">{l.kode_aset} - {l.nama_aset}</div>
                <div className="text-slate-400">{l.peminjam_nama} | Kembali: {l.tanggal_kembali_rencana}</div>
                <div className="text-slate-500">{l.keperluan}</div>
              </div>
              {l.status_peminjaman === 'Dipinjam' ? (
                <button type="button" onClick={() => onReturn(l.id)} className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"><RotateCcw className="w-3.5 h-3.5" />Kembalikan</button>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500 font-bold">Dikembalikan</span>
              )}
            </div>
          ))}
        </div>

        <div className={`rounded-2xl border p-5 shadow-sm space-y-2.5 text-xs ${boxCls}`}>
          <h4 className="font-bold text-sm mb-2">Histori Mutasi Penempatan ({assignments.length})</h4>
          {assignments.map((m) => (
            <div key={m.id} className={`p-3 rounded-xl border ${dark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="font-bold text-teal-500">{m.kode_aset} ({m.tanggal})</div>
              <div className="mt-0.5">{m.lokasi_asal} -&gt; <strong>{m.lokasi_tujuan}</strong> (PJ: {m.penanggung_jawab_baru})</div>
              <div className="text-slate-400">{m.alasan_mutasi}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}