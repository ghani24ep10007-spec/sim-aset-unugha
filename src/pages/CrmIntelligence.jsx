import React, { useState, useMemo } from 'react';
import { Search, Upload, Download, UserPlus, ArrowRight, PhoneCall, Calculator } from 'lucide-react';
import { exportToCsv, parseSimpleCsv } from '../utils/csvExport';
import { formatMoney, openWhatsAppUrl } from '../utils/assetCode';

export default function CrmIntelligence({ customers, activeRole, dark, currency, onAddCustomer, onImportCustomers, onConvertToOrder }) {
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ nama_klien: '', instansi: '', segmen: 'VIP Enterprise', spending_score: 90, estimasi_budget: 8500000, kontak_wa: '' });
  const [clvCfg, setClvCfg] = useState({ avgDeal: 6500000, repeatYear: 2, retentionYears: 3, leadsMonth: 25, convPct: 18 });

  const canEdit = activeRole !== 'klien_portal';
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';
  const filtered = useMemo(() => customers.filter((c) => !query.trim() || [c.nama_klien, c.instansi, c.segmen].some((v) => String(v || '').toLowerCase().includes(query.toLowerCase()))), [customers, query]);

  const clvValue = clvCfg.avgDeal * clvCfg.repeatYear * clvCfg.retentionYears;
  const estDealsMonth = Math.max(1, Math.round((clvCfg.leadsMonth * clvCfg.convPct) / 100));
  const estRevMonth = estDealsMonth * clvCfg.avgDeal;

  const handleCsv = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const mapped = parseSimpleCsv(reader.result).map((row, idx) => ({
        id: `${Date.now()}-${idx}`, nama_klien: row.nama_klien || row.name || `Lead ${idx + 1}`,
        instansi: row.instansi || row.company || 'UMKM/Corp', segmen: 'VIP Enterprise',
        spending_score: Number(row.spending_score || 80), estimasi_budget: Number(row.estimasi_budget || 6000000), kontak_wa: row.kontak_wa || '-'
      }));
      if (mapped.length > 0) onImportCustomers(mapped);
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      <div>
        <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 text-[10px] font-bold">MK CRM | SPRINT E: FUNNEL CAPACITY, CLV &amp; WA FOLLOW-UP</span>
        <h2 className="text-xl font-extrabold mt-1">CRM Growth Planner, Kalkulator CLV &amp; Prospek VIP</h2>
      </div>

      {/* FUNNEL CAPACITY & CLV CALCULATOR */}
      <div className={`rounded-2xl border p-4 grid grid-cols-1 lg:grid-cols-2 gap-4 ${boxCls}`}>
        <div className="space-y-2.5">
          <div className="font-bold text-xs flex items-center gap-1.5 text-cyan-400"><Calculator className="w-4 h-4" />Simulator Funnel &amp; Customer Lifetime Value (CLV)</div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div><label className="block text-slate-400 text-[10px] font-bold">Avg Deal (Rp)</label><input type="number" value={clvCfg.avgDeal} onChange={(e) => setClvCfg({ ...clvCfg, avgDeal: Number(e.target.value) })} className={`rounded-lg border px-2 py-1.5 ${inpCls}`} /></div>
            <div><label className="block text-slate-400 text-[10px] font-bold">Lead / Bln</label><input type="number" value={clvCfg.leadsMonth} onChange={(e) => setClvCfg({ ...clvCfg, leadsMonth: Number(e.target.value) })} className={`rounded-lg border px-2 py-1.5 ${inpCls}`} /></div>
            <div><label className="block text-slate-400 text-[10px] font-bold">Konversi (%)</label><input type="number" value={clvCfg.convPct} onChange={(e) => setClvCfg({ ...clvCfg, convPct: Number(e.target.value) })} className={`rounded-lg border px-2 py-1.5 ${inpCls}`} /></div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2.5 text-xs items-center">
          <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30"><div className="text-[10px] text-slate-400">CLV (3 THN)</div><div className="font-extrabold text-indigo-400 text-sm tabular-nums mt-1">{formatMoney(clvValue, currency)}</div></div>
          <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30"><div className="text-[10px] text-slate-400">CLOSING / BLN</div><div className="font-extrabold text-cyan-400 text-sm tabular-nums mt-1">{estDealsMonth} Klien</div></div>
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30"><div className="text-[10px] text-slate-400">OMZET / BLN</div><div className="font-extrabold text-emerald-500 text-sm tabular-nums mt-1">{formatMoney(estRevMonth, currency)}</div></div>
        </div>
      </div>

      {canEdit && (
        <form onSubmit={(e) => { e.preventDefault(); if (!form.nama_klien.trim()) return; onAddCustomer({ id: String(Date.now()), ...form, spending_score: Number(form.spending_score), estimasi_budget: Number(form.estimasi_budget) }); setForm({ ...form, nama_klien: '', instansi: '' }); }} className={`rounded-2xl border p-4 grid grid-cols-1 md:grid-cols-6 gap-3 ${boxCls}`}>
          <input required placeholder="Nama Prospek *" value={form.nama_klien} onChange={(e) => setForm({ ...form, nama_klien: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
          <input required placeholder="Instansi / Bisnis *" value={form.instansi} onChange={(e) => setForm({ ...form, instansi: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
          <select value={form.segmen} onChange={(e) => setForm({ ...form, segmen: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`}><option value="VIP Enterprise">VIP Enterprise</option><option value="Global Startup">Global Startup</option><option value="Growth UMKM">Growth UMKM</option></select>
          <input type="number" min="1" max="100" value={form.spending_score} onChange={(e) => setForm({ ...form, spending_score: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
          <input type="number" min="0" value={form.estimasi_budget} onChange={(e) => setForm({ ...form, estimasi_budget: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
          <button type="submit" className="rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer py-2"><UserPlus className="w-4 h-4" />Tambah</button>
        </form>
      )}
      <div className={`rounded-2xl border p-4 space-y-4 ${boxCls}`}>
        <div className="flex flex-wrap gap-2 justify-between">
          <div className="relative flex-1 min-w-[200px]"><Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari prospek..." className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs ${inpCls}`} /></div>
          <div className="flex gap-2">
            {canEdit && <label className="px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-500 text-xs font-bold flex items-center gap-1 cursor-pointer"><Upload className="w-3.5 h-3.5" />Import CSV<input type="file" accept=".csv" onChange={handleCsv} className="hidden" /></label>}
            <button type="button" onClick={() => exportToCsv('crm-ghani-jasa.csv', filtered)} className="px-3 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-400 text-xs font-bold flex items-center gap-1 cursor-pointer"><Download className="w-3.5 h-3.5" />CSV</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead><tr className="border-b border-slate-500/20 text-slate-400"><th className="p-3">Prospek</th><th className="p-3">Segmen</th><th className="p-3">Score</th><th className="p-3">Budget</th><th className="p-3 text-right">Follow-Up WA &amp; Order</th></tr></thead>
            <tbody className="divide-y divide-slate-500/15">
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td className="p-3"><div className="font-bold">{c.nama_klien}</div><div className="text-slate-400">{c.instansi}</div></td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 font-bold">{c.segmen}</span></td>
                  <td className="p-3 font-bold tabular-nums">{c.spending_score}/100</td>
                  <td className="p-3 font-bold tabular-nums">{formatMoney(c.estimasi_budget, currency)}</td>
                  <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                    <button type="button" onClick={() => openWhatsAppUrl(`Halo Bapak/Ibu ${c.nama_klien} (${c.instansi}), ini follow-up penawaran WebApp Ghani Jasa Secsion (WA 0895-6226-68417).`)} className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-500 font-bold cursor-pointer"><PhoneCall className="w-3.5 h-3.5 inline mr-1" />Follow-Up WA</button>
                    {canEdit && <button type="button" onClick={() => onConvertToOrder(c)} className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">Order <ArrowRight className="w-3 h-3 inline" /></button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}