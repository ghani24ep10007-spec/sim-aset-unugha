import React from 'react';
import { Briefcase, Users, Kanban, Building2, ArrowUpRight, ShieldAlert, Images } from 'lucide-react';
import CanvaAgencyHero from '../components/CanvaAgencyHero';
import Scene3DHologram from '../components/Scene3DHologram';
import { PRODUCT_ITEMS } from './ProductShowcase';
import { formatMoney } from '../utils/assetCode';

export default function AgencyHub({ orders, customers, tasks, assets, audits, dark, lang, currency, activeRole, onNavigate, onOpenAi }) {
  const totalVal = orders.reduce((s, o) => s + Number(o.total_biaya || 0), 0);
  const inProgressTasks = tasks.filter((t) => t.stage !== 'Production').length;
  const cardCls = dark ? 'bg-slate-900 border-slate-800 hover:border-indigo-500/60 text-slate-100' : 'bg-white border-slate-200 hover:border-indigo-400 text-slate-900';

  const kpis = [
    { label: lang === 'EN' ? 'Active Pipeline Value' : 'Total Nilai Proyek', value: formatMoney(totalVal, currency), sub: `${orders.length} active client orders`, icon: Briefcase, badge: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30', tab: 'portal' },
    { label: 'Agile Sprint Queue', value: `${inProgressTasks} Tasks`, sub: `${tasks.filter((t) => t.stage === 'Production').length} shipped to prod`, icon: Kanban, badge: 'bg-sky-500/15 text-sky-400 border-sky-500/30', tab: 'kanban' },
    { label: 'CRM Leads & VIP', value: `${customers.length} Accounts`, sub: 'Lead scoring & CSV sync', icon: Users, badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30', tab: 'crm' },
    { label: 'SIM-ASET UNUGHA', value: `${assets.filter((a) => a.is_active).length} Assets`, sub: 'Flagship Institutional ERP', icon: Building2, badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', tab: 'simaset' }
  ];

  return (
    <div className="space-y-6">
      <CanvaAgencyHero lang={lang} activeRole={activeRole} onNavigate={onNavigate} onOpenAi={onOpenAi} />
      <Scene3DHologram onNavigate={onNavigate} />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <button key={k.label} type="button" onClick={() => onNavigate(k.tab)} className={`card-lift text-left rounded-2xl border p-5 group cursor-pointer shadow-sm ${cardCls}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">{k.label}</span>
                <span className={`p-2 rounded-xl border ${k.badge}`}><Icon className="w-4 h-4" /></span>
              </div>
              <div className="flex items-baseline justify-between mt-3">
                <span className="text-2xl font-extrabold tabular-nums">{k.value}</span>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 transition" />
              </div>
              <div className="text-xs text-slate-400 mt-1">{k.sub}</div>
            </button>
          );
        })}
      </div>

      {/* PREVIEW GAMBAR HASIL PRODUK LANGSUNG DI LAYAR UTAMA */}
      <div className={`rounded-3xl border p-5 shadow-sm space-y-4 ${dark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm flex items-center gap-2"><Images className="w-4 h-4 text-indigo-500" />Hasil Produk Visual Unggulan (Klik untuk Galeri Lengkap)</h3>
          <button type="button" onClick={() => onNavigate('produk')} className="text-xs font-bold text-indigo-500 hover:underline cursor-pointer">Lihat Semua 6 Produk -&gt;</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PRODUCT_ITEMS.slice(0, 3).map((p) => (
            <button key={p.id} type="button" onClick={() => onNavigate('produk')} className={`card-lift group text-left rounded-2xl border overflow-hidden cursor-pointer ${dark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="aspect-[16/10] overflow-hidden bg-slate-950">
                <img src={p.img} alt={p.title} className="w-full h-full object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div className="p-3.5">
                <div className="flex justify-between items-center gap-2">
                  <div className="font-bold text-xs truncate">{p.title}</div>
                  <span className="text-[11px] font-extrabold text-emerald-500">{formatMoney(p.priceIdr, currency)}</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 truncate">{p.subtitle}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className={`rounded-2xl border p-5 shadow-sm ${dark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm flex items-center gap-1.5"><ShieldAlert className="w-4 h-4 text-emerald-500" />Live Audit Trail</h3>
          <button type="button" onClick={() => onNavigate('api')} className="text-xs font-bold text-indigo-500 hover:underline cursor-pointer">OpenAPI &amp; Logs -&gt;</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
          {audits.slice(0, 4).map((log) => (
            <div key={log.id} className={`p-2.5 rounded-xl border ${dark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex justify-between font-bold"><span className="text-indigo-400">{log.aksi}</span><span className="text-slate-400 font-mono text-[10px]">{log.waktu}</span></div>
              <div className="text-slate-400 mt-0.5 truncate">{log.entitas_id} - {log.ringkasan}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}