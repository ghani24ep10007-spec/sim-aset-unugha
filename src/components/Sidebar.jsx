import React from 'react';
import {
  Sparkles, LayoutDashboard, Globe, CalendarRange, Rocket, LineChart, ShieldAlert, Scale,
  Images, Calculator, FolderKanban, Kanban, Users, Lock, Building2, Code2, Database, X
} from 'lucide-react';
import { WA_PHONE_DISPLAY } from '../utils/assetCode';

export default function Sidebar({ activeTab, setActiveTab, mobileOpen, setMobileOpen, isLive, backendOk }) {
  const coreMenu = [
    { id: 'hub', label: 'Executive Hub', desc: 'Canva KPI & Motion', icon: LayoutDashboard },
    { id: 'ecosystem', label: 'Ecosystem & Proposal', desc: '8 WebApp + Buku 3D PMS', icon: Globe },
    { id: 'produk', label: 'Galeri Hasil Produk', desc: 'Visual Mockup & Demo', icon: Images },
    { id: 'katalog', label: 'Katalog & Quotation', desc: 'Paket DP 50% & WA', icon: Calculator },
    { id: 'portal', label: 'Portal Klien & BAST', desc: 'E-Sign, Chat & Invoice', icon: FolderKanban },
    { id: 'kanban', label: 'Agile Sprint Board', desc: 'Jira/Linear Delivery', icon: Kanban }
  ];
  const sem5Menu = [
    { id: 'pmo', label: 'A. PMO Gantt & EVM', desc: 'MK Project Mgmt (XML)', icon: CalendarRange },
    { id: 'techno', label: 'B. Techno BMC & ROI', desc: 'MK Technopreneur', icon: Rocket },
    { id: 'datascience', label: 'C. Data Science OLS', desc: 'MK Data Science', icon: LineChart },
    { id: 'cybersec', label: 'D. Cyber Threat Lab', desc: 'MK Cyber Security', icon: ShieldAlert },
    { id: 'crm', label: 'E. CRM Funnel & CLV', desc: 'MK CRM + WA Follow-Up', icon: Users },
    { id: 'ethics', label: 'F. RACI & UU PDP', desc: 'MK Etika Profesi TI', icon: Scale }
  ];
  const sysMenu = [
    { id: 'simaset', label: 'SIM-ASET UNUGHA', desc: 'MK Web Programming', icon: Building2 },
    { id: 'vault', label: 'Vault & SLA Support', desc: 'AES-256 & Helpdesk', icon: Lock },
    { id: 'api', label: 'OpenAPI & Audit', desc: 'API Explorer & Logs', icon: Code2 }
  ];

  const renderGroup = (title, items) => (
    <div className="mb-3">
      <div className="px-3 pt-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">{title}</div>
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button key={item.id} type="button" onClick={() => { setActiveTab(item.id); setMobileOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition cursor-pointer mb-0.5 ${active ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'}`}>
            <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">{item.label}</div>
              <div className={`text-[10px] truncate ${active ? 'text-indigo-100' : 'text-slate-500'}`}>{item.desc}</div>
            </div>
          </button>
        );
      })}
    </div>
  );

  const navBody = (
    <div className="flex flex-col h-full bg-[#060912] text-slate-100 border-r border-slate-800/90">
      <div className="p-4 border-b border-slate-800/90 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-cyan-500 to-emerald-400 animate-aurora flex items-center justify-center">
            <Sparkles className="w-4.5 h-4.5 text-slate-950" />
          </div>
          <div>
            <div className="font-extrabold text-sm text-white leading-tight">Ghani Jasa Secsion</div>
            <div className="text-[10.5px] text-emerald-400 font-semibold">Full Semester-5 Suite</div>
          </div>
        </div>
        <button type="button" onClick={() => setMobileOpen(false)} className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 cursor-pointer"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-2.5 flex-1 overflow-y-auto">
        {renderGroup('Agency Workspace', coreMenu)}
        {renderGroup('Perencanaan MK Semester 5', sem5Menu)}
        {renderGroup('UNUGHA & DevSecOps', sysMenu)}
      </div>
      <div className="p-3 border-t border-slate-800/90 text-[10.5px]">
        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <div className="flex justify-between"><span className="text-slate-400 flex items-center gap-1"><Database className="w-3 h-3 text-emerald-400" />Supabase</span><span className="font-bold text-emerald-400">{isLive ? 'LIVE' : 'SYNC'}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Serverless</span><span className="font-bold text-cyan-400">{backendOk ? 'VERCEL 200' : 'NO-DOCKER'}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">WhatsApp</span><span className="font-mono font-bold text-emerald-400">{WA_PHONE_DISPLAY}</span></div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-68 shrink-0 h-screen sticky top-0">{navBody}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] h-full shadow-2xl">{navBody}</div>
          <div className="flex-1 bg-slate-950/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
        </div>
      )}
    </>
  );
}