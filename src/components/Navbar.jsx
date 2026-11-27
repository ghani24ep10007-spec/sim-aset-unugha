import React from 'react';
import { NavLink } from 'react-router-dom';
import { Database, LayoutDashboard, Package, ClipboardList, ShieldCheck, Briefcase } from 'lucide-react';
import { isSupabaseConfigured } from '../services/supabaseClient';

export default function Navbar() {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
      isActive
        ? 'bg-emerald-950/70 text-white border border-emerald-400/50'
        : 'text-emerald-100 hover:bg-emerald-700/70'
    }`;

  return (
    <header className="bg-emerald-800 text-white shadow-md sticky top-0 z-20 print:hidden">
      <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight">SIM-ASET UNUGHA &amp; Ghani Jasa</h1>
          <p className="text-xs text-emerald-200">Vercel + Supabase (No Docker) &bull; app.syifanur.my.id</p>
        </div>

        <nav className="flex flex-wrap items-center gap-1.5">
          <NavLink to="/" className={linkClass}><LayoutDashboard className="w-4 h-4" /> Dashboard</NavLink>
          <NavLink to="/aset" className={linkClass}><Package className="w-4 h-4" /> Data Aset</NavLink>
          <NavLink to="/peminjaman" className={linkClass}><ClipboardList className="w-4 h-4" /> Peminjaman</NavLink>
          <NavLink to="/audit" className={linkClass}><ShieldCheck className="w-4 h-4" /> Audit &amp; Opname</NavLink>
          <NavLink to="/jasa" className={linkClass}><Briefcase className="w-4 h-4" /> Portal Jasa</NavLink>
        </nav>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
            isSupabaseConfigured
              ? 'bg-emerald-700 border-emerald-500 text-emerald-50'
              : 'bg-amber-500/20 border-amber-300/40 text-amber-100'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          {isSupabaseConfigured ? 'Supabase Live' : 'Mode Preview (.env)'}
        </span>
      </div>
    </header>
  );
}