import React from 'react';
import { ShieldCheck, Layers, ArrowRightLeft, ClipboardCheck, Globe, LayoutDashboard } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'aset', label: 'Data Aset & CSV', icon: Layers },
  { id: 'transaksi', label: 'Pinjam & Mutasi', icon: ArrowRightLeft },
  { id: 'opname', label: 'Opname & RLS Audit', icon: ClipboardCheck },
  { id: 'webcraft', label: 'WebCraft Agency', icon: Globe }
];

export default function Navbar({ activeTab, setActiveTab, activeRole, setActiveRole, isLive, backendOk }) {
  return (
    <header className="bg-emerald-900 text-white shadow-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-700 border border-emerald-500/40 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-emerald-200" />
          </div>
          <div>
            <h1 className="font-bold text-base sm:text-lg tracking-tight leading-tight">
              SIM-ASET UNUGHA & WebCraft Portal
            </h1>
            <p className="text-xs text-emerald-200">
              app.syifanur.my.id | Serverless Vercel + Supabase (100% No-Docker)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className={`px-2.5 py-1 rounded-full font-semibold border ${
            isLive
              ? 'bg-emerald-500/20 text-emerald-100 border-emerald-400/50'
              : 'bg-amber-500/20 text-amber-100 border-amber-400/50'
          }`}>
            {isLive ? 'Supabase Live' : 'Mode Preview Lokal'}
          </span>
          <span className={`px-2.5 py-1 rounded-full font-semibold border ${
            backendOk
              ? 'bg-sky-500/20 text-sky-100 border-sky-400/50'
              : 'bg-slate-700 text-slate-200 border-slate-500'
          }`}>
            {backendOk ? 'API Vercel Aktif' : 'API Lokal'}
          </span>
          <select
            aria-label="Pilih Role Aktif"
            value={activeRole}
            onChange={(e) => setActiveRole(e.target.value)}
            className="bg-emerald-950 border border-emerald-700 rounded-lg px-2.5 py-1 text-emerald-100 font-medium cursor-pointer"
          >
            <option value="admin_sarpras">Role: Admin Sarpras</option>
            <option value="pengelola_aset">Role: Pengelola Aset</option>
            <option value="dosen_staf">Role: Dosen / Staf</option>
            <option value="pimpinan">Role: Pimpinan</option>
            <option value="auditor">Role: Auditor Internal</option>
          </select>
        </div>
      </div>

      <nav className="bg-emerald-950/70 border-t border-emerald-800">
        <div className="max-w-7xl mx-auto px-4 flex overflow-x-auto gap-1 py-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-white text-emerald-900 shadow-sm'
                    : 'text-emerald-100 hover:bg-emerald-800/70'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}