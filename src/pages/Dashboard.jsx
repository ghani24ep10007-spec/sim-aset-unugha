import React from 'react';
import { Package, CheckCircle2, FileText, GitBranch, ShieldCheck, Activity } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

export default function Dashboard({ assets, loans }) {
  const totalNilai = assets.reduce((acc, a) => acc + Number(a.nilai_perolehan || 0), 0);
  const tersedia = assets.filter((a) => a.status === 'Tersedia').length;
  const pemeliharaan = assets.filter((a) => a.status === 'Dalam Pemeliharaan' || a.kondisi !== 'Baik').length;

  const checklists = [
    { title: 'Dokumen PRD, SRS & Desain', status: 'Siap di /docs', icon: FileText },
    { title: 'Clean Architecture React', status: 'Navbar & Footer Terpisah', icon: Package },
    { title: 'Vercel + Supabase SQL', status: 'Skema Terintegrasi', icon: CheckCircle2 },
    { title: 'Git & Conventional Commits', status: 'Terproteksi .gitignore', icon: GitBranch },
  ];

  const lifecycle = [
    '1. Perencanaan Kebutuhan',
    '2. Pengadaan / Penerimaan',
    '3. Registrasi & Label QR',
    '4. Penempatan & Peminjaman',
    '5. Pemeliharaan & Stock Opname',
    '6. Penghapusan & Audit Trail',
  ];

  return (
    <div className="space-y-6">
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Dashboard Terpadu SIM-ASET UNUGHA Cilacap
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Menggabungkan kerangka MVP Modul Praktikum Prodi Sistem Informasi dengan siklus hidup aset,
              aturan kode unik permanen, dan kontrol audit dari Dokumen Desain Sistem (SIMASET-UNUGHA-DES-001).
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            <ShieldCheck className="w-4 h-4" /> RBAC &amp; Audit Ready
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Total Register Aset</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{assets.length}</p>
          </div>
          <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200">
            <p className="text-xs text-emerald-700">Aset Tersedia</p>
            <p className="text-2xl font-bold text-emerald-900 mt-1">{tersedia}</p>
          </div>
          <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
            <p className="text-xs text-amber-700">Perlu Perawatan / Rusak</p>
            <p className="text-2xl font-bold text-amber-900 mt-1">{pemeliharaan}</p>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Nilai Perolehan / Pinjam</p>
            <p className="text-lg font-bold text-slate-900 mt-1">{formatRupiah(totalNilai)}</p>
            <p className="text-[11px] text-slate-500">{loans.length} transaksi peminjaman</p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {checklists.map((item, idx) => {
          const IconComp = item.icon;
          return (
            <div key={idx} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800">
                <IconComp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                <p className="text-xs text-emerald-700 mt-0.5">{item.status}</p>
              </div>
            </div>
          );
        })}
      </section>

      <section className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-emerald-800" />
          <h3 className="text-sm font-semibold text-slate-900">Siklus Hidup Aset Kampus (Desain Sistem Bab 5)</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
          {lifecycle.map((step, i) => (
            <div key={i} className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs font-medium text-emerald-900">
              {step}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}