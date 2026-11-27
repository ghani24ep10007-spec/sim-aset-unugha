import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-12">
      <div className="max-w-6xl mx-auto px-4 py-5 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-slate-500">
        <p>
          &copy; {new Date().getFullYear()} Program Studi Sistem Informasi — Universitas Nahdlatul Ulama Al Ghazali (UNUGHA) Cilacap
        </p>
        <p className="font-medium text-emerald-800">
          Vercel + Supabase &bull; app.syifanur.my.id
        </p>
      </div>
    </footer>
  );
}