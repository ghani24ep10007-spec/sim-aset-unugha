import React, { useState, useMemo } from 'react';
import { ShieldAlert, Download, Printer, Plus, ShieldCheck } from 'lucide-react';
import { loadPersisted } from '../utils/assetCode';
import { exportToCsv } from '../utils/csvExport';

const INIT_THREATS = [
  { id: 'T1', owasp: 'A01 Broken Access Control', asset: 'Tabel assets & portal_orders', likelihood: 4, impact: 5, mitigation: 'Supabase Strict RLS + get_my_role() RBAC 5-Role', status: 'Mitigated' },
  { id: 'T2', owasp: 'A02 Cryptographic Failures', asset: 'Kredensial Handover Klien', likelihood: 3, impact: 5, mitigation: 'Enkripsi server-side AES-256-GCM (/api/vault)', status: 'Mitigated' },
  { id: 'T3', owasp: 'A03 Injection (SQLi/XSS)', asset: 'Input Form & Query Filter', likelihood: 3, impact: 4, mitigation: 'Parameterized Supabase SDK + Regex CHECK SQL', status: 'Mitigated' },
  { id: 'T4', owasp: 'A07 Auth & Token Leakage', asset: 'API Token Cloudflare / Vercel', likelihood: 4, impact: 4, mitigation: '.env masuk .gitignore + Rotasi Token Berkala', status: 'Monitoring' },
  { id: 'T5', owasp: 'A09 Logging & Monitoring Failures', asset: 'Histori Mutasi & Penghapusan', likelihood: 2, impact: 4, mitigation: 'Audit Trail Append-Only + Anti Hard-Delete Trigger', status: 'Mitigated' }
];

const IR_PLANS = [
  { tier: 'P1 Critical (Data Breach / Down)', rto: '15 Menit', rpo: '5 Menit', action: 'Revoke token, aktifkan Cloudflare Under Attack Mode, restore snapshot Supabase & lapor WA 0895-6226-68417.' },
  { tier: 'P2 High (SSL / DNS Misroute)', rto: '1 Jam', rpo: '0 Menit', action: 'Audit CNAME Cloudflare DNS Only, jalankan verify Vercel REST API v10 & polling curl 1.1.1.1.' },
  { tier: 'P3 Standard (UI Bug / Minor)', rto: '12 Jam', rpo: '0 Menit', action: 'Reproduksi di staging, uji dist/index.html, rilis hotfix via Cloudflare Pages / Vercel.' }
];

export default function CyberSecurityPlanning({ activeRole, dark, onAudit }) {
  const canEdit = activeRole !== 'klien_portal';
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  const [threats, setThreats] = useState(() => loadPersisted('ghani_cyber_threats_v1', INIT_THREATS));
  const [form, setForm] = useState({ owasp: 'A05 Security Misconfiguration', asset: '', likelihood: 3, impact: 4, mitigation: '' });

  const save = (next) => { setThreats(next); try { localStorage.setItem('ghani_cyber_threats_v1', JSON.stringify(next)); } catch {} };

  const stats = useMemo(() => {
    const mitigated = threats.filter((t) => t.status === 'Mitigated').length;
    const score = threats.length ? Math.round((mitigated / threats.length) * 100) : 100;
    const avgRisk = threats.length ? (threats.reduce((s, t) => s + t.likelihood * t.impact, 0) / threats.length).toFixed(1) : '0';
    return { mitigated, score, avgRisk };
  }, [threats]);

  const toggleStatus = (id) => {
    if (!canEdit) return;
    save(threats.map((t) => (t.id === id ? { ...t, status: t.status === 'Mitigated' ? 'Monitoring' : 'Mitigated' } : t)));
    onAudit?.('CYBER_STATUS', id, 'Update status mitigasi OWASP');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-400 text-[10px] font-bold mb-1">
            <ShieldAlert className="w-3 h-3" />MK CYBER SECURITY | SPRINT D: DEVSECOPS &amp; GRC
          </span>
          <h2 className="text-xl font-extrabold">Threat Modeling OWASP Top 10, Matriks RLS &amp; Incident Response</h2>
          <p className="text-xs text-slate-400">Pemetaan risiko kuantitatif (Likelihood x Impact), kontrol keamanan Supabase Strict RLS, dan rencana pemulihan bencana RTO/RPO.</p>
        </div>
        <div className="no-print flex gap-2">
          <button type="button" onClick={() => exportToCsv('cyber-threat-model.csv', threats)} className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"><Download className="w-4 h-4" />Export CSV</button>
          <button type="button" onClick={() => window.print()} className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"><Printer className="w-4 h-4" />Cetak Audit PDF</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`card-lift rounded-2xl border p-4 ${boxCls}`}><div className="text-[11px] font-bold text-slate-400">SECURITY POSTURE SCORE</div><div className="text-2xl font-extrabold text-emerald-500 mt-1 tabular-nums">{stats.score}%</div><div className="text-[11px] text-slate-400">{stats.mitigated}/{threats.length} Ancaman Termitigasi</div></div>
        <div className={`card-lift rounded-2xl border p-4 ${boxCls}`}><div className="text-[11px] font-bold text-slate-400">RATA-RATA SKOR RISIKO</div><div className="text-2xl font-extrabold text-amber-400 mt-1 tabular-nums">{stats.avgRisk} / 25</div><div className="text-[11px] text-slate-400">Skala Likelihood x Impact</div></div>
        <div className={`card-lift rounded-2xl border p-4 ${boxCls}`}><div className="text-[11px] font-bold text-slate-400">TARGET RECOVERY (P1)</div><div className="text-2xl font-extrabold text-cyan-400 mt-1">RTO 15m / RPO 5m</div><div className="text-[11px] text-slate-400">Zero-Docker Cloud Failover</div></div>
      </div>

      {canEdit && (
        <form onSubmit={(e) => { e.preventDefault(); if (!form.asset.trim()) return; save([{ id: `T-${Date.now()}`, ...form, likelihood: Number(form.likelihood), impact: Number(form.impact), status: 'Monitoring' }, ...threats]); onAudit?.('CYBER_ADD', form.owasp, form.asset); setForm({ ...form, asset: '', mitigation: '' }); }} className={`no-print rounded-2xl border p-4 grid grid-cols-1 md:grid-cols-6 gap-2.5 ${boxCls}`}>
          <input value={form.owasp} onChange={(e) => setForm({ ...form, owasp: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`} placeholder="Kategori OWASP" />
          <input required value={form.asset} onChange={(e) => setForm({ ...form, asset: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`} placeholder="Aset / Endpoint Target *" />
          <input required value={form.mitigation} onChange={(e) => setForm({ ...form, mitigation: e.target.value })} className={`md:col-span-2 rounded-xl border px-3 py-2 text-xs ${inpCls}`} placeholder="Kontrol Mitigasi Teknis *" />
          <input type="number" min="1" max="5" value={form.impact} onChange={(e) => setForm({ ...form, impact: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`} placeholder="Impact 1-5" />
          <button type="submit" className="rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer py-2"><Plus className="w-4 h-4" />Tambah Risiko</button>
        </form>
      )}

      <div className={`rounded-2xl border p-4 overflow-x-auto ${boxCls}`}>
        <table className="w-full text-left text-xs">
          <thead><tr className="border-b border-slate-500/20 text-slate-400"><th className="p-2.5">OWASP Threat</th><th className="p-2.5">Target Aset</th><th className="p-2.5">Risiko (L x I)</th><th className="p-2.5">Mitigasi RLS / Enkripsi</th><th className="p-2.5 text-right">Status</th></tr></thead>
          <tbody className="divide-y divide-slate-500/15">
            {threats.map((t) => {
              const risk = t.likelihood * t.impact;
              return (
                <tr key={t.id}>
                  <td className="p-2.5 font-bold text-rose-400">{t.owasp}</td>
                  <td className="p-2.5">{t.asset}</td>
                  <td className="p-2.5 font-mono font-bold"><span className={`px-2 py-0.5 rounded-md ${risk >= 15 ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'}`}>{risk} ({t.likelihood}x{t.impact})</span></td>
                  <td className="p-2.5 text-slate-400">{t.mitigation}</td>
                  <td className="p-2.5 text-right">
                    <button type="button" onClick={() => toggleStatus(t.id)} className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${t.status === 'Mitigated' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-400'}`}>{t.status}</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {IR_PLANS.map((ir) => (
          <div key={ir.tier} className={`rounded-2xl border p-4 space-y-1.5 ${boxCls}`}>
            <div className="font-extrabold text-cyan-400 flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-500" />{ir.tier}</div>
            <div className="font-mono text-emerald-500 font-bold">RTO: {ir.rto} | RPO: {ir.rpo}</div>
            <p className="text-slate-400 leading-relaxed">{ir.action}</p>
          </div>
        ))}
      </div>
    </div>
  );
}