import React, { useState } from 'react';
import { ArrowRightLeft, RotateCcw, MapPin } from 'lucide-react';

export default function TransaksiMutasi({ assets, loans, assignments, activeRole, onBorrow, onReturn, onMutate }) {
  const availableAssets = assets.filter((a) => a.is_active && a.status === 'Tersedia');
  const activeAssets = assets.filter((a) => a.is_active);
  const canApprove = ['admin_sarpras', 'pengelola_aset'].includes(activeRole);

  const [loanForm, setLoanForm] = useState({
    asset_id: availableAssets[0]?.id || '',
    peminjam_nama: '',
    unit_peminjam: 'Prodi Sistem Informasi',
    tanggal_kembali_rencana: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    keperluan: ''
  });

  const [mutForm, setMutForm] = useState({
    asset_id: activeAssets[0]?.id || '',
    lokasi_tujuan: 'Lab Komputer Terpadu Lt.2',
    unit_tujuan: 'Fakultas Matematika & Ilmu Komputer',
    penanggung_jawab_baru: 'Kepala Lab SI',
    alasan_mutasi: ''
  });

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
        <form onSubmit={submitLoan} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-emerald-700" />
            Transaksi Peminjaman Aset
          </h3>
          <p className="text-xs text-slate-500">
            Otomatis mengubah status aset menjadi <strong>Dipinjam</strong> dan mengunci tombol nonaktif selama barang berada di peminjam.
          </p>
          <select
            value={loanForm.asset_id}
            onChange={(e) => setLoanForm({ ...loanForm, asset_id: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            {availableAssets.length === 0 && <option value="">Semua aset sedang dipinjam</option>}
            {availableAssets.map((a) => (
              <option key={a.id} value={a.id}>{a.kode_aset} - {a.nama_aset}</option>
            ))}
          </select>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Nama Peminjam (Dosen/Staf/Mhs)"
              value={loanForm.peminjam_nama}
              onChange={(e) => setLoanForm({ ...loanForm, peminjam_nama: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={loanForm.tanggal_kembali_rencana}
              onChange={(e) => setLoanForm({ ...loanForm, tanggal_kembali_rencana: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <input
            required
            placeholder="Keperluan peminjaman (misal: Sidang Skripsi / Kuliah Praktikum)"
            value={loanForm.keperluan}
            onChange={(e) => setLoanForm({ ...loanForm, keperluan: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={availableAssets.length === 0}
            className="w-full py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-semibold cursor-pointer"
          >
            Catat Peminjaman &amp; Kunci Status Aset
          </button>
        </form>

        <form onSubmit={submitMutation} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-teal-700" />
            Mutasi Lokasi / Unit / Penanggung Jawab
          </h3>
          <p className="text-xs text-slate-500">
            Menyimpan histori lokasi lama ke tabel <code>asset_assignments</code> agar keterlacakan auditor tidak hilang.
          </p>
          <select
            value={mutForm.asset_id}
            onChange={(e) => setMutForm({ ...mutForm, asset_id: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            {activeAssets.map((a) => (
              <option key={a.id} value={a.id}>{a.kode_aset} ({a.lokasi_aktif})</option>
            ))}
          </select>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Lokasi Tujuan Baru"
              value={mutForm.lokasi_tujuan}
              onChange={(e) => setMutForm({ ...mutForm, lokasi_tujuan: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Penanggung Jawab Baru"
              value={mutForm.penanggung_jawab_baru}
              onChange={(e) => setMutForm({ ...mutForm, penanggung_jawab_baru: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <input
            required
            placeholder="Alasan / Nomor Berita Acara Mutasi"
            value={mutForm.alasan_mutasi}
            onChange={(e) => setMutForm({ ...mutForm, alasan_mutasi: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={!canApprove}
            className="w-full py-2.5 rounded-xl bg-teal-800 hover:bg-teal-700 disabled:bg-slate-300 text-white text-xs font-semibold cursor-pointer"
          >
            {canApprove ? 'Eksekusi Mutasi & Catat Audit' : 'Hanya Admin Sarpras / Pengelola Aset'}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h4 className="font-bold text-slate-800 mb-3">Riwayat Peminjaman Aktif &amp; Selesai</h4>
          <div className="space-y-2.5 text-xs">
            {loans.map((l) => (
              <div key={l.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-slate-900">{l.kode_aset} - {l.nama_aset}</div>
                  <div className="text-slate-600">{l.peminjam_nama} ({l.unit_peminjam}) | Kembali: {l.tanggal_kembali_rencana}</div>
                  <div className="text-slate-500">Keperluan: {l.keperluan}</div>
                </div>
                {l.status_peminjaman === 'Dipinjam' ? (
                  <button
                    type="button"
                    onClick={() => onReturn(l.id)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Kembalikan
                  </button>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-semibold">Dikembalikan</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h4 className="font-bold text-slate-800 mb-3">Riwayat Mutasi Penempatan (Traceability)</h4>
          <div className="space-y-2.5 text-xs">
            {assignments.map((m) => (
              <div key={m.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-teal-800">{m.kode_aset} - {m.tanggal}</div>
                <div className="text-slate-700 mt-0.5">
                  {m.lokasi_asal} -&gt; <strong>{m.lokasi_tujuan}</strong> (PJ: {m.penanggung_jawab_baru})
                </div>
                <div className="text-slate-500">Berita Acara: {m.alasan_mutasi}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}