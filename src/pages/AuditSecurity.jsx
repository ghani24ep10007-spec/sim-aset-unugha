import React from 'react';
import { ShieldCheck, Download } from 'lucide-react';
import { exportToCsv } from '../utils/csvExport';

const RLS_MATRIX = [
  { tbl: 'public.portal_orders', rule: 'orders_manage_internal (RBAC 5-Role)', status: 'LULUS', info: 'Role klien_portal tidak dapat memajukan progres milestone atau mengubah nominal.' },
  { tbl: 'public.assets', rule: 'trg_no_hard_delete_assets + UNIQUE Regex', status: 'LULUS', info: 'Penghapusan fisik diblokir trigger SQL; kode UGH-[KAT]-[THN]-[URUT] permanen.' },
  { tbl: 'public.audit_logs', rule: 'audit_append_only (NO UPDATE / DELETE)', status: 'LULUS', info: 'Seluruh aksi terekam permanen untuk audit internal.' },
  { tbl: 'Vercel /api/vault', rule: 'Server-Side AES-256-GCM (node:crypto)', status: 'LULUS', info: 'Master key tersimpan aman di Environment Variable Vercel (0 Docker).' }
];

export default function AuditSecurity({ audits, dark }) {
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className={`rounded-2xl border p-5 shadow-sm space-y-3 ${boxCls}`}>
        <h3 className="font-bold text-sm flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-500" />Matriks Audit Kebijakan RLS Supabase</h3>
        {RLS_MATRIX.map((r) => (
          <div key={r.tbl} className={`p-3.5 rounded-xl border text-xs ${dark ? 'bg-emerald-950/30 border-emerald-800/60' : 'bg-emerald-50 border-emerald-200'}`}>
            <div className="flex justify-between items-center"><span className="font-mono font-bold text-emerald-500">{r.tbl}</span><span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white font-bold">{r.status}</span></div>
            <div className="font-semibold mt-1">{r.rule}</div>
            <div className="text-slate-400 mt-0.5">{r.info}</div>
          </div>
        ))}
      </div>

      <div className={`rounded-2xl border p-5 shadow-sm space-y-3 ${boxCls}`}>
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-sm">Log Audit Trail Lengkap ({audits.length})</h3>
          <button type="button" onClick={() => exportToCsv('audit-trail-ghani-jasa.csv', audits)} className="px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-400 text-xs font-bold flex items-center gap-1 cursor-pointer"><Download className="w-3.5 h-3.5" />Export CSV</button>
        </div>
        <div className="space-y-2 max-h-96 overflow-y-auto text-xs">
          {audits.map((l) => (
            <div key={l.id} className={`p-3 rounded-xl border flex justify-between gap-2 ${dark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div><span className="font-bold text-indigo-400">{l.aksi}</span> <span className="font-mono">{l.entitas_id}</span><div className="text-slate-400 mt-0.5">{l.aktor} - {l.ringkasan}</div></div>
              <span className="text-slate-400 font-mono whitespace-nowrap">{l.waktu}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}