import React from 'react';
import { Menu, Search, UserCheck, Sun, Moon, Globe, Bot } from 'lucide-react';

const TITLES = {
  hub: 'Executive Hub - Ghani Jasa Secsion',
  produk: 'Galeri Visual Produk & Hasil Proyek',
  katalog: 'Katalog Paket Bergambar & Kalkulator WA',
  portal: 'Portal Klien: 5-Fase, E-Sign BAST & Chat',
  kanban: 'Agile Delivery Sprint Board',
  pmo: 'Sprint A (MK Project Mgmt): Gantt Chart SVG & EVM',
  techno: 'Sprint B (MK Technopreneur): BMC 9-Blok, SWOT & ROI',
  datascience: 'Sprint C (MK Data Science): OLS Forecasting & Clustering',
  cybersec: 'Sprint D (MK Cyber Security): OWASP Threat Model & RTO/RPO',
  crm: 'Sprint E (MK CRM): Funnel Capacity, CLV & WA Follow-Up',
  ethics: 'Sprint F (MK Etika Profesi): RACI Matrix, Charter & UU PDP',
  simaset: 'Flagship MK Web Programming: SIM-ASET UNUGHA',
  vault: 'Security Trust Center, AES-256 Vault & SLA',
  api: 'Developer OpenAPI Explorer & Audit Trail'
};

export default function Topbar({ activeTab, setMobileOpen, activeRole, setActiveRole, onOpenPalette, onOpenAi, dark, setDark, lang, setLang, currency, setCurrency }) {
  return (
    <header className={`sticky top-0 z-30 backdrop-blur border-b px-4 sm:px-6 py-3 transition ${dark ? 'bg-slate-950/90 border-slate-800 text-slate-100' : 'bg-white/90 border-slate-200 text-slate-900'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded-xl border border-slate-300/30 hover:bg-slate-500/10 cursor-pointer"><Menu className="w-5 h-5" /></button>
          <div>
            <h1 className="text-sm sm:text-base font-extrabold leading-tight">{TITLES[activeTab] || TITLES.hub}</h1>
            <p className="text-[11px] text-slate-400">ghani-jasa-secsion.vercel.app | app.syifanur.my.id | Full MK Semester 5</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button type="button" onClick={onOpenAi} className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"><Bot className="w-3.5 h-3.5" />AI Support</button>
          <button type="button" onClick={onOpenPalette} className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs cursor-pointer ${dark ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-600'}`}><Search className="w-3.5 h-3.5" /><kbd className="text-[10px] font-bold">Ctrl+K</kbd></button>
          <button type="button" onClick={() => setLang((l) => (l === 'ID' ? 'EN' : 'ID'))} className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer ${dark ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-200'}`}><Globe className="w-3.5 h-3.5 text-indigo-500" />{lang}</button>
          <button type="button" onClick={() => setCurrency((c) => (c === 'IDR' ? 'USD' : 'IDR'))} className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${dark ? 'bg-slate-900 border-slate-700 text-emerald-400' : 'bg-slate-100 border-slate-200 text-emerald-700'}`}>{currency}</button>
          <button type="button" onClick={() => setDark((d) => !d)} className={`p-2 rounded-xl border cursor-pointer ${dark ? 'bg-slate-900 border-slate-700 text-amber-300' : 'bg-slate-100 border-slate-200'}`}>{dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}</button>
          <div className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 border ${dark ? 'bg-indigo-950/60 border-indigo-700/50 text-indigo-200' : 'bg-indigo-50 border-indigo-200 text-indigo-950'}`}>
            <UserCheck className="w-4 h-4 text-indigo-500" />
            <select aria-label="Role RBAC" value={activeRole} onChange={(e) => setActiveRole(e.target.value)} className="bg-transparent text-xs font-bold focus:outline-none cursor-pointer">
              <option className="text-slate-900" value="super_admin">1. Super Admin</option>
              <option className="text-slate-900" value="project_manager">2. Project Manager</option>
              <option className="text-slate-900" value="developer">3. Developer</option>
              <option className="text-slate-900" value="finance">4. Finance</option>
              <option className="text-slate-900" value="klien_portal">5. Client Portal</option>
            </select>
          </div>
        </div>
      </div>
    </header>
  );
}