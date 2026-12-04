import React, { useState } from 'react';
import { Scale, Download, Printer, CheckCircle2 } from 'lucide-react';
import { loadPersisted } from '../utils/assetCode';
import { exportToCsv } from '../utils/csvExport';

const INIT_RACI = [
  { task: 'Persetujuan Project Charter & Anggaran', admin: 'A', pm: 'R', dev: 'C', client: 'I' },
  { task: 'Arsitektur Clean Code & Supabase Strict RLS', admin: 'A', pm: 'I', dev: 'R', client: 'I' },
  { task: 'Uji UAT, Validasi Data & E-Sign BAST', admin: 'C', pm: 'R', dev: 'C', client: 'A' },
  { task: 'Perlindungan Data Pribadi (UU PDP) & Vault', admin: 'A', pm: 'C', dev: 'R', client: 'I' },
  { task: 'Serah Terima Source Code & HKI Klien', admin: 'R', pm: 'A', dev: 'C', client: 'A' }
];

const INIT_PDP = [
  { id: 'P1', clause: 'UU PDP Pasal 20 - Persetujuan Eksplisit Pemrosesan Data', done: true },
  { id: 'P2', clause: 'UU PDP Pasal 35 - Keamanan Enkripsi (AES-256 & RLS)', done: true },
  { id: 'P3', clause: 'UU PDP Pasal 46 - Notifikasi Insiden Kebocoran Data <= 3x24 Jam', done: true },
  { id: 'P4', clause: 'Kode Etik Profesi TI - Bebas Plagiasi & Lisensi Open-Source Legal', done: true },
  { id: 'P5', clause: 'Audit Trail Append-Only & Hak Portabilitas Data (Export CSV)', done: true }
];

export default function GovernanceEthicsPlanning({ activeRole, dark, onAudit }) {
  const canEdit = activeRole !== 'klien_portal';
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  const [charter, setCharter] = useState(() => loadPersisted('ghani_charter_v1', {
    title: 'Implementasi Platform WebApp Enterprise & SIM-ASET',
    sponsor: 'Ghani Jasa Secsion / UNUGHA Cilacap',
    objective: 'Menyediakan sistem digital 24/7 tanpa biaya VPS dengan kepatuhan Strict RLS dan UU PDP.',
    ethicsPledge: 'Seluruh kode orisinal, menghormati HKI klien, menjaga kerahasiaan data pribadi, dan bebas backdoor.'
  }));
  const [raci, setRaci] = useState(() => loadPersisted('ghani_raci_v1', INIT_RACI));
  const [pdp, setPdp] = useState(() => loadPersisted('ghani_pdp_v1', INIT_PDP));

  const compliancePct = Math.round((pdp.filter((x) => x.done).length / Math.max(1, pdp.length)) * 100);
  const togglePdp = (id) => {
    if (!canEdit) return;
    const next = pdp.map((x) => (x.id === id ? { ...x, done: !x.done } : x));
    setPdp(next);
    try { localStorage.setItem('ghani_pdp_v1', JSON.stringify(next)); } catch {}
    onAudit?.('ETHICS_PDP_CHECK', id, 'Update kepatuhan UU PDP');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-[10px] font-bold mb-1">
            <Scale className="w-3 h-3" />MK ETIKA PROFESI | SPRINT F: IT GOVERNANCE &amp; UU PDP
          </span>
          <h2 className="text-xl font-extrabold">Matriks RACI, Project Charter &amp; Kepatuhan UU PDP / Kode Etik TI</h2>
          <p className="text-xs text-slate-400">Menjamin tata kelola peran proyek (Responsible, Accountable, Consulted, Informed) dan kepatuhan hukum data pribadi.</p>
        </div>
        <div className="no-print flex gap-2">
          <button type="button" onClick={() => exportToCsv('governance-raci-pdp.csv', raci)} className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"><Download className="w-4 h-4" />Export CSV</button>
          <button type="button" onClick={() => window.print()} className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"><Printer className="w-4 h-4" />Cetak Charter PDF</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`rounded-2xl border p-5 space-y-3 text-xs ${boxCls}`}>
          <h3 className="font-extrabold text-sm text-indigo-400">Project Charter &amp; Ikrar Etika Profesi TI</h3>
          <div><label className="block text-slate-400 font-bold mb-1">Judul Charter Proyek</label><input disabled={!canEdit} value={charter.title} onChange={(e) => { const n = { ...charter, title: e.target.value }; setCharter(n); localStorage.setItem('ghani_charter_v1', JSON.stringify(n)); }} className={`w-full rounded-xl border px-3 py-2 ${inpCls}`} /></div>
          <div><label className="block text-slate-400 font-bold mb-1">Sponsor / Pemilik Sistem</label><input disabled={!canEdit} value={charter.sponsor} onChange={(e) => { const n = { ...charter, sponsor: e.target.value }; setCharter(n); localStorage.setItem('ghani_charter_v1', JSON.stringify(n)); }} className={`w-full rounded-xl border px-3 py-2 ${inpCls}`} /></div>
          <div><label className="block text-slate-400 font-bold mb-1">Tujuan Strategis</label><textarea rows="2" disabled={!canEdit} value={charter.objective} onChange={(e) => { const n = { ...charter, objective: e.target.value }; setCharter(n); localStorage.setItem('ghani_charter_v1', JSON.stringify(n)); }} className={`w-full rounded-xl border p-2.5 ${inpCls}`} /></div>
          <div><label className="block text-slate-400 font-bold mb-1">Komitmen Kode Etik &amp; HKI</label><textarea rows="2" disabled={!canEdit} value={charter.ethicsPledge} onChange={(e) => { const n = { ...charter, ethicsPledge: e.target.value }; setCharter(n); localStorage.setItem('ghani_charter_v1', JSON.stringify(n)); }} className={`w-full rounded-xl border p-2.5 ${inpCls}`} /></div>
        </div>

        <div className={`rounded-2xl border p-5 space-y-3 text-xs ${boxCls}`}>
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-sm text-emerald-500">Checklist Kepatuhan UU PDP &amp; GDPR</h3>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500 font-extrabold">{compliancePct}% PATUH</span>
          </div>
          <div className="space-y-2">
            {pdp.map((item) => (
              <label key={item.id} className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer ${item.done ? 'border-emerald-500/35 bg-emerald-500/10' : 'border-slate-500/20'}`}>
                <input type="checkbox" checked={item.done} disabled={!canEdit} onChange={() => togglePdp(item.id)} className="accent-emerald-600" />
                <span className="font-semibold flex-1">{item.clause}</span>
                {item.done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className={`rounded-2xl border p-5 overflow-x-auto ${boxCls}`}>
        <h3 className="font-extrabold text-sm mb-3">Matriks RACI Tata Kelola Proyek (R=Responsible, A=Accountable, C=Consulted, I=Informed)</h3>
        <table className="w-full text-left text-xs">
          <thead><tr className="border-b border-slate-500/20 text-slate-400"><th className="p-2.5">Aktivitas Tata Kelola</th><th className="p-2.5 text-center">Super Admin</th><th className="p-2.5 text-center">Project Manager</th><th className="p-2.5 text-center">Developer</th><th className="p-2.5 text-center">Klien / Instansi</th></tr></thead>
          <tbody className="divide-y divide-slate-500/15">
            {raci.map((row) => (
              <tr key={row.task}>
                <td className="p-2.5 font-bold">{row.task}</td>
                {[row.admin, row.pm, row.dev, row.client].map((roleCode, i) => (
                  <td key={i} className="p-2.5 text-center">
                    <span className={`px-2.5 py-1 rounded-lg font-mono font-extrabold ${roleCode === 'R' ? 'bg-indigo-500/20 text-indigo-400' : roleCode === 'A' ? 'bg-emerald-500/20 text-emerald-500' : roleCode === 'C' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-500/20 text-slate-400'}`}>{roleCode}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}