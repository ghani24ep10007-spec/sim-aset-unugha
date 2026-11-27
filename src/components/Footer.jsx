import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-12 print:hidden">
      <div className="max-w-6xl mx-auto px-4 py-5 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} Prodi Sistem Informasi UNUGHA Cilacap &amp; Ghani Jasa Secsion</p>
        <p className="font-medium text-emerald-800">app.syifanur.my.id &bull; ghani-jasa-secsion.vercel.app &bull; No Docker</p>
      </div>
    </footer>
  );
}