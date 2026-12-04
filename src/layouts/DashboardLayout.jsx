import React, { useState } from 'react';
import { PhoneCall, Sparkles } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import { WA_PHONE_DISPLAY, openWhatsAppUrl } from '../utils/assetCode';

const ROLE_BANNERS = {
  super_admin: { label: 'SUPER ADMIN COMMAND FX', desc: 'Akses penuh 9 modul + AI CTO Copilot + Kontrol RBAC & Audit Trail', color: 'from-indigo-600 via-purple-600 to-emerald-500' },
  project_manager: { label: 'PROJECT MANAGER WORKSPACE', desc: 'Kendali Agile Kanban, 5 Milestone ISO 29148 & AI Delivery Copilot', color: 'from-sky-600 to-indigo-600' },
  developer: { label: 'FULL-STACK DEVELOPER MODE', desc: 'OpenAPI Explorer, Vault AES-256-GCM, Supabase RLS & AI Tech Architect', color: 'from-emerald-600 to-teal-600' },
  finance: { label: 'FINANCE & BILLING MODE', desc: 'Split Invoice DP 50%, Kurs IDR/USD, BAST & AI Billing Analyst', color: 'from-amber-600 to-orange-600' },
  klien_portal: { label: 'PORTAL PELANGGAN INTERAKTIF', desc: 'Lihat Galeri Hasil Produk, Pantau Progres, E-Sign BAST & AI Concierge 24/7', color: 'from-indigo-600 to-emerald-500' }
};

export default function DashboardLayout({ activeTab, setActiveTab, activeRole, setActiveRole, isLive, backendOk, onOpenPalette, onOpenAi, dark, setDark, lang, setLang, currency, setCurrency, toast, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const rb = ROLE_BANNERS[activeRole] || ROLE_BANNERS.super_admin;

  return (
    <div className={`min-h-screen flex transition-colors ${dark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} isLive={isLive} backendOk={backendOk} lang={lang} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar activeTab={activeTab} setMobileOpen={setMobileOpen} activeRole={activeRole} setActiveRole={setActiveRole} onOpenPalette={onOpenPalette} onOpenAi={onOpenAi} dark={dark} setDark={setDark} lang={lang} setLang={setLang} currency={currency} setCurrency={setCurrency} />
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-5">
          {/* ANIMATED ROLE STATUS BAR (SEMUA ROLE + SUPER ADMIN AURORA FX) */}
          <div key={activeRole} className={`animate-fade-up rounded-2xl p-3 px-4 bg-gradient-to-r ${rb.color} animate-aurora text-white flex flex-wrap items-center justify-between gap-2 shadow-md`}>
            <div className="flex items-center gap-2 text-xs font-extrabold">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{rb.label}</span>
              <span className="hidden sm:inline font-medium text-white/85">- {rb.desc}</span>
            </div>
            <button type="button" onClick={onOpenAi} className="px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-[11px] font-bold cursor-pointer transition">
              Buka AI Copilot Role Ini
            </button>
          </div>

          <div key={`${activeTab}-${activeRole}`} className="animate-fade-up space-y-6">
            {children}
          </div>
        </main>
        <footer className={`border-t px-6 py-4 text-xs flex flex-col sm:flex-row justify-between gap-2 ${dark ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'}`}>
          <span><strong className="text-indigo-500">Ghani Jasa Secsion</strong> | WhatsApp HQ: <strong className="font-mono">{WA_PHONE_DISPLAY}</strong></span>
          <span>Global Enterprise v8.0 | Animated Multi-Role + AI Support + Product Showcase</span>
        </footer>
      </div>

      <button type="button" onClick={() => openWhatsAppUrl('Halo Ghani Jasa Secsion, saya mengakses ghani-jasa-secsion.vercel.app dan ingin pesan WebApp.')} className="no-print fixed bottom-5 left-5 lg:left-72 z-40 px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-2xl flex items-center gap-2 cursor-pointer transition hover:scale-105">
        <PhoneCall className="w-4 h-4" /><span>WA {WA_PHONE_DISPLAY}</span>
      </button>

      {toast && (
        <div className="no-print fixed top-20 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-emerald-500/40 text-xs font-bold flex items-center gap-2.5 animate-fade-up">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />{toast}
        </div>
      )}
    </div>
  );
}