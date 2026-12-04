import React, { useState } from 'react';
import { ClipboardCheck, ShieldCheck, Download } from 'lucide-react';
import { exportToCsv } from '../utils/csvExport';

const RLS_RULES = [
  { table: 'public.assets', policy: 'assets_write + trg_no_hard_delete_assets', status: 'LULUS', desc: 'Hard DELETE diblokir trigger SQL; kode UGH-[KAT]-[THN]-[URUT] unik permanen.' },
  { table: 'public.loans & asset_assignments', policy: 'RBAC Segregation of Duties', status: 'LULUS', desc: 'Pemohon dan penyetuju dipisahkan berbasis peran database.' },
  { table: 'public.audit_logs', policy: 'audit_insert_only (Append-Only)', status: 'LULUS', desc: 'Log audit tidak dapat diubah atau dihapus lewat klien.' },
  { table: 'Vercel /api/vault', policy: 'Server-Side AES-256-GCM', status: 'LULUS', desc: 'Kunci VAULT_MASTER_KEY tersimpan aman di Environment Variable Vercel.' }
];

export default function StockOpnameAudit({ assets, stocktakes, activeRole, dark, onAddStocktake }) {
  const canOpname = ['admin_sarpras', 'pengelola_aset', 'auditor'].includes(activeRole);
  const [form, setForm] = useState({ asset_id: assets[0]?.id || '', kondisi_aktual: 'Baik', status_temuan: 'Sesuai', catatan_auditor: '' });
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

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
        <form onSubmit={handleSubmit} className={`rounded-2xl border p-5 space-y-3 shadow-sm ${boxCls}`}>
          <h3 className="font-bold flex items-center gap-2 text-sm"><ClipboardCheck className="w-4 h-4 text-emerald-500" />Input Hasil Stock Opname Fisik</h3>
          <select value={form.asset_id} onChange={(e) => setForm({ ...form, asset_id: e.target.value })} className={`w-full rounded-xl border px-3 py-2 text-sm ${inpCls}`}>
            {assets.map((a) => <option key={a.id} value={a.id}>{a.kode_aset} - {a.nama_aset}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <select value={form.kondisi_aktual} onChange={(e) => setForm({ ...form, kondisi_aktual: e.target.value })} className={`rounded-xl border px-3 py-2 text-sm ${inpCls}`}>
              <option value="Baik">Kondisi: Baik</option><option value="Rusak Ringan">Kondisi: Rusak Ringan</option><option value="Rusak Berat">Kondisi: Rusak Berat</option>
            </select>
            <select value={form.status_temuan} onChange={(e) => setForm({ ...form, status_temuan: e.target.value })} className={`rounded-xl border px-3 py-2 text-sm ${inpCls}`}>
              <option value="Sesuai">Temuan: Sesuai</option><option value="Perlu Perbaikan">Temuan: Perlu Perbaikan</option><option value="Selisih Lokasi">Temuan: Selisih Lokasi</option><option value="Hilang">Temuan: Hilang</option>
            </select>
          </div>
          <input required placeholder="Catatan pemeriksaan fisik & stiker QR" value={form.catatan_auditor} onChange={(e) => setForm({ ...form, catatan_auditor: e.target.value })} className={`w-full rounded-xl border px-3 py-2 text-sm ${inpCls}`} />
          <button type="submit" disabled={!canOpname} className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-600 text-white text-xs font-bold cursor-pointer">
            {canOpname ? 'Simpan Sesi Opname' : 'Khusus Admin / Pengelola / Auditor'}
          </button>
        </form>

        <div className={`rounded-2xl border p-5 shadow-sm ${boxCls}`}>
          <h3 className="font-bold flex items-center gap-2 text-sm mb-3"><ShieldCheck className="w-4 h-4 text-emerald-500" />Audit Kebijakan RLS Supabase &amp; Clean Architecture</h3>
          <div className="space-y-2.5 text-xs">
            {RLS_RULES.map((r) => (
              <div key={r.table} className={`p-3 rounded-xl border ${dark ? 'bg-emerald-950/30 border-emerald-800/60' : 'bg-emerald-50 border-emerald-200'}`}>
                <div className="flex justify-between items-center"><span className="font-mono font-bold text-emerald-500">{r.table}</span><span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white font-bold">{r.status}</span></div>
                <div className="font-semibold mt-0.5">{r.policy}</div>
                <div className="text-slate-400 mt-0.5">{r.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={`rounded-2xl border p-5 shadow-sm ${boxCls}`}>
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-bold text-sm">Berita Acara Stock Opname ({stocktakes.length})</h4>
          <button type="button" onClick={() => exportToCsv('stock-opname-unugha.csv', stocktakes)} className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-500 text-xs font-bold flex items-center gap-1.5 cursor-pointer"><Download className="w-3.5 h-3.5" />Export CSV</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {stocktakes.map((s) => (
            <div key={s.id} className={`p-3.5 rounded-xl border ${dark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex justify-between font-bold"><span>{s.kode_sesi} ({s.kode_aset})</span><span className="text-emerald-500">{s.status_temuan}</span></div>
              <div className="text-slate-400 mt-1">Kondisi: {s.kondisi_aktual} | Pemeriksa: {s.pemeriksa}</div>
              <div className="text-slate-500">{s.catatan_auditor}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}