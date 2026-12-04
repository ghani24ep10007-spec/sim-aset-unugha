import React, { useState } from 'react';
import { Calculator, CheckCircle2, Send, Plus } from 'lucide-react';
import { formatMoney, openWhatsAppQuotation, WA_PHONE_DISPLAY } from '../utils/assetCode';

const PACKAGES = [
  { id: 'Startup Landing & MVP', price: 1500000, img: '/products/startup-mvp.svg', badge: 'Fast Launch', desc: 'Responsive web app, Cloudflare SSL, & WA direct funnel.', items: ['Mobile-First Design System', 'Cloudflare SSL HTTPS Domain', 'Direct WhatsApp Lead Funnel'] },
  { id: 'Company Profile + CMS', price: 3500000, img: '/products/company-cms.svg', badge: 'Most Popular', desc: 'Corporate portal with dynamic catalog & SEO 98/100.', items: ['Up to 8 Dynamic Modules', 'Sub-2s Core Web Vitals', 'Admin Training & Docs'] },
  { id: 'POS & Commerce WebApp', price: 5500000, img: '/products/pos-kasir.svg', badge: 'SME Growth', desc: 'Cloud POS, thermal receipt print, & Offline PWA.', items: ['Supabase PostgreSQL DB', 'Receipt Print & CSV Export', 'Multi-Role RBAC Cashier'] },
  { id: 'Global Enterprise ERP / SIM-ASET', price: 8500000, img: '/products/sim-aset-erp.svg', badge: 'Enterprise ISO', desc: 'Full-scale ERP / SIM-ASET with Strict RLS & AI Copilot.', items: ['Clean Architecture + Strict RLS', 'E-Signature BAST/MSA & QR', 'AES-256 Vault + AI Support'] }
];

export default function KatalogOrder({ dark, lang, currency, onCreateOrder }) {
  const [selectedPkg, setSelectedPkg] = useState(PACKAGES[3].id);
  const [halaman, setHalaman] = useState(8);
  const [addAuth, setAddAuth] = useState(true);
  const [addAi, setAddAi] = useState(true);
  const [klienNama, setKlienNama] = useState('');
  const [klienKontak, setKlienKontak] = useState('');
  const [brief, setBrief] = useState('');

  const pkgObj = PACKAGES.find((p) => p.id === selectedPkg) || PACKAGES[0];
  const total = pkgObj.price + Number(halaman) * 200000 + (addAuth ? 1000000 : 0) + (addAi ? 750000 : 0);
  const dp50 = total * 0.5;
  const fiturSummary = `${halaman} modul${addAuth ? ' + Multi-Role RLS & AES-256 Vault' : ''}${addAi ? ' + AI Support Copilot 24/7' : ''}`;

  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  const handleOrder = (e) => {
    e.preventDefault();
    if (!klienNama.trim()) return;
    onCreateOrder({
      id: String(Date.now()),
      order_code: `WC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      klien_nama: klienNama.trim(),
      klien_kontak: klienKontak.trim() || '-',
      paket_layanan: `${selectedPkg} (${halaman} mod)`,
      total_biaya: total, dp_50: dp50, milestone_aktif: 1,
      status_bayar: 'Menunggu DP 50%', signed_bast: '', catatan_brief: brief.trim() || fiturSummary
    });
    setKlienNama(''); setKlienKontak(''); setBrief('');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {PACKAGES.map((p) => {
          const active = selectedPkg === p.id;
          return (
            <button key={p.id} type="button" onClick={() => setSelectedPkg(p.id)} className={`card-lift group text-left rounded-2xl border overflow-hidden flex flex-col justify-between transition cursor-pointer ${active ? 'border-indigo-500 ring-2 ring-indigo-500/25 ' + boxCls : boxCls + ' hover:border-indigo-400'}`}>
              <div>
                <div className="relative aspect-[16/10] bg-slate-950 overflow-hidden">
                  <img src={p.img} alt={p.id} className="w-full h-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-slate-950/80 text-emerald-300 text-[10px] font-bold border border-white/15">{p.badge}</span>
                </div>
                <div className="p-4">
                  <h3 className="font-extrabold text-sm">{p.id}</h3>
                  <div className="text-lg font-extrabold text-emerald-500 mt-1 tabular-nums">{formatMoney(p.price, currency)}</div>
                  <p className="text-[11px] text-slate-400 mt-1.5">{p.desc}</p>
                  <ul className="mt-2.5 space-y-1 text-[11px]">
                    {p.items.map((it) => <li key={it} className="flex items-center gap-1.5 text-slate-400"><CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" /><span>{it}</span></li>)}
                  </ul>
                </div>
              </div>
              <div className="px-4 pb-4">
                <div className={`text-center py-2 rounded-xl text-xs font-bold ${active ? 'bg-indigo-600 text-white' : 'bg-indigo-500/10 text-indigo-400'}`}>
                  {active ? 'Paket Dipilih' : 'Pilih Paket Ini'}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleOrder} className={`rounded-3xl border p-6 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-6 ${boxCls}`}>
        <div className="space-y-4">
          <h3 className="font-extrabold text-base flex items-center gap-2"><Calculator className="w-5 h-5 text-indigo-500" />Kalkulator Scope &amp; Split Invoice (DP 50%)</h3>
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">Jumlah Modul / Halaman: <span className="text-indigo-400">{halaman}</span></label>
            <input type="range" min="3" max="20" value={halaman} onChange={(e) => setHalaman(e.target.value)} className="w-full accent-indigo-600" />
          </div>
          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-2 font-medium cursor-pointer"><input type="checkbox" checked={addAuth} onChange={(e) => setAddAuth(e.target.checked)} className="accent-indigo-600" />Multi-Role RBAC + Supabase RLS + AES-256 Vault (+{formatMoney(1000000, currency)})</label>
            <label className="flex items-center gap-2 font-medium cursor-pointer"><input type="checkbox" checked={addAi} onChange={(e) => setAddAi(e.target.checked)} className="accent-indigo-600" />AI Support Copilot 24/7 + Integrasi WhatsApp (+{formatMoney(750000, currency)})</label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required placeholder="Nama Klien / Instansi *" value={klienNama} onChange={(e) => setKlienNama(e.target.value)} className={`rounded-xl border px-3 py-2 text-sm ${inpCls}`} />
            <input placeholder="No. WA / Email Klien" value={klienKontak} onChange={(e) => setKlienKontak(e.target.value)} className={`rounded-xl border px-3 py-2 text-sm ${inpCls}`} />
          </div>
          <textarea rows="2" placeholder="Ringkasan kebutuhan fitur atau domain yang diinginkan..." value={brief} onChange={(e) => setBrief(e.target.value)} className={`w-full rounded-xl border p-3 text-xs ${inpCls}`} />
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 p-5">
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-400">Official Quotation ({currency})</div>
            <div className="text-lg font-extrabold">{selectedPkg}</div>
            <div className="text-xs text-slate-400">{fiturSummary}</div>
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-indigo-500/20">
              <div><div className="text-xs text-slate-400">Total Estimasi</div><div className="text-2xl font-extrabold tabular-nums">{formatMoney(total, currency)}</div></div>
              <div><div className="text-xs text-slate-400">Split DP 50%</div><div className="text-2xl font-extrabold text-emerald-500 tabular-nums">{formatMoney(dp50, currency)}</div></div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"><Plus className="w-4 h-4" />Buat Order Portal</button>
            <button type="button" onClick={() => openWhatsAppQuotation({ klien: klienNama, paket: selectedPkg, total, dp: dp50, fitur: fiturSummary, currency, lang })} className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer">
              <Send className="w-4 h-4" />WA {WA_PHONE_DISPLAY}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}