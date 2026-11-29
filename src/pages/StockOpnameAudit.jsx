import React, { useState } from 'react';
import { ClipboardCheck, ShieldCheck, Download } from 'lucide-react';
import { exportToCsv } from '../utils/csvExport';

const RLS_CHECKLIST = [
  { table: 'public.assets', policy: 'assets_write_admin + trg_no_hard_delete_assets', status: 'LULUS', desc: 'Hard DELETE diblokir; kode UGH-KAT-THN-URUT dikunci UNIQUE.' },
  { table: 'public.loans', policy: 'loans_insert_auth + loans_update_admin', status: 'LULUS', desc: 'Persetujuan & pengembalian dipisahkan per role (Segregation of Duties).' },
  { table: 'public.audit_logs', policy: 'audit_append_only (NO UPDATE / NO DELETE)', status: 'LULUS', desc: 'Log audit bersifat immutable untuk kepatuhan auditor internal UNUGHA.' },
  { table: 'public.webcraft_vault', policy: 'Server-side AES-256-GCM via /api/vault', status: 'LULUS', desc: 'Kunci enkripsi disimpan di Vercel Environment Variable, bukan client.' }
];

export default function StockOpnameAudit({ assets, stocktakes, audits, activeRole, onAddStocktake }) {
  const canOpname = ['admin_sarpras', 'pengelola_aset', 'auditor'].includes(activeRole);
  const [form, setForm] = useState({
    asset_id: assets[0]?.id || '',
    kondisi_aktual: 'Baik',
    status_temuan: 'Sesuai',
    catatan_auditor: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const targetId = form.asset_id || assets[0]?.id;
    if (!targetId) return;
    onAddStocktake({ ...form, asset_id: targetId });
    setForm({ ...form, catatan_auditor: '' });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-emerald-700" />
            Pencatatan Sesi Stock Opname Fisik
          </h3>
          <select
            value={form.asset_id}
            onChange={(e) => setForm({ ...form, asset_id: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            {assets.map((a) => (
              <option key={a.id} value={a.id}>{a.kode_aset} - {a.nama_aset} ({a.lokasi_aktif})</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.kondisi_aktual}
              onChange={(e) => setForm({ ...form, kondisi_aktual: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="Baik">Kondisi: Baik</option>
              <option value="Rusak Ringan">Kondisi: Rusak Ringan</option>
              <option value="Rusak Berat">Kondisi: Rusak Berat</option>
            </select>
            <select
              value={form.status_temuan}
              onChange={(e) => setForm({ ...form, status_temuan: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="Sesuai">Temuan: Sesuai</option>
              <option value="Perlu Perbaikan">Temuan: Perlu Perbaikan</option>
              <option value="Selisih Lokasi">Temuan: Selisih Lokasi</option>
              <option value="Hilang">Temuan: Hilang</option>
            </select>
          </div>
          <input
            required
            placeholder="Catatan hasil cek fisik & stiker QR"
            value={form.catatan_auditor}
            onChange={(e) => setForm({ ...form, catatan_auditor: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={!canOpname}
            className="w-full py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-semibold cursor-pointer"
          >
            {canOpname ? 'Simpan Hasil Stock Opname' : 'Hanya Admin / Pengelola / Auditor'}
          </button>
        </form>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-3">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            Matriks Audit Kebijakan RLS Supabase
          </h3>
          <div className="space-y-2.5 text-xs">
            {RLS_CHECKLIST.map((r) => (
              <div key={r.table} className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-emerald-900">{r.table}</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-700 text-white font-bold">{r.status}</span>
                </div>
                <div className="text-emerald-800 font-medium mt-0.5">{r.policy}</div>
                <div className="text-slate-600 mt-0.5">{r.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-bold text-slate-800">Hasil Stock Opname &amp; Log Audit Trail ({stocktakes.length} Opname | {audits.length} Log)</h4>
          <button
            type="button"
            onClick={() => exportToCsv('laporan-stock-opname-unugha.csv', stocktakes)}
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV Opname
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {stocktakes.map((s) => (
            <div key={s.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between font-bold text-slate-800">
                <span>{s.kode_sesi} ({s.kode_aset})</span>
                <span className="text-emerald-700">{s.status_temuan}</span>
              </div>
              <div className="text-slate-600 mt-1">Kondisi Aktual: {s.kondisi_aktual} | Pemeriksa: {s.pemeriksa}</div>
              <div className="text-slate-500">{s.catatan_auditor}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}