import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-12">
      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
        <div>
          <strong className="text-emerald-800">SIM-ASET UNUGHA Cilacap</strong> &amp;{' '}
          <strong className="text-indigo-700">Ghani Jasa Secsion (WebCraft Agency)</strong>
        </div>
        <div>
          Arsitektur Clean Architecture UNUGHA | Vercel Serverless + Supabase RLS | 100% No-Docker
        </div>
      </div>
    </footer>
  );
}