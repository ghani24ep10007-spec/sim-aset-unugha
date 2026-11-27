import React from 'react';
import { NavLink } from 'react-router-dom';
import { Database, LayoutDashboard, Package, ClipboardList } from 'lucide-react';
import { isSupabaseConfigured } from '../services/supabaseClient';

export default function Navbar() {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
      isActive
        ? 'bg-emerald-950/60 text-white border border-emerald-500/50'
        : 'text-emerald-100 hover:bg-emerald-700/70'
    }`;

  return (
    <header className="bg-emerald-800 text-white shadow-md sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight">SIM-ASET UNUGHA</h1>
          <p className="text-xs text-emerald-200">
            Sistem Informasi Manajemen Inventaris &amp; Siklus Hidup Aset
          </p>
        </div>

        <nav className="flex items-center gap-2">
          <NavLink to="/" className={linkClass}>
            <LayoutDashboard className="w-4 h-4" /> Dashboard
          </NavLink>
          <NavLink to="/aset" className={linkClass}>
            <Package className="w-4 h-4" /> Data Aset
          </NavLink>
          <NavLink to="/peminjaman" className={linkClass}>
            <ClipboardList className="w-4 h-4" /> Peminjaman
          </NavLink>
        </nav>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
            isSupabaseConfigured
              ? 'bg-emerald-700 border-emerald-500 text-emerald-50'
              : 'bg-amber-500/20 border-amber-300/40 text-amber-100'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          {isSupabaseConfigured ? 'Supabase Live' : 'Mode Preview (.env belum diisi)'}
        </span>
      </div>
    </header>
  );
}