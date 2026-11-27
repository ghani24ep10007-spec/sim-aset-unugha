import React from 'react';
import { Link } from 'react-router-dom';
import { Package, CheckCircle2, FileText, GitBranch, Activity, Briefcase } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

export default function Dashboard({ assets, loans, orders }) {
  const activeAssets = assets.filter((a) => a.status !== 'Dihapus');
  const totalNilai = activeAssets.reduce((acc, a) => acc + Number(a.nilai_perolehan || 0), 0);
  const tersedia = activeAssets.filter((a) => a.status === 'Tersedia').length;
  const totalOrderNilai = orders.reduce((acc, o) => acc + Number(o.budget || 0), 0);

  const checklists = [
    { title: 'Dokumen PRD, SRS & Desain', status: 'Siap di /docs', icon: FileText },
    { title: 'Clean Architecture React', status: 'Navbar & Footer Terpisah', icon: Package },
    { title: 'Vercel + Supabase (No Docker)', status: 'ghani-jasa-secsion', icon: CheckCircle2 },
    { title: 'GitHub & .env Terproteksi', status: 'abyfineid/project-aset', icon: GitBranch },
  ];

  const lifecycle = [
    '1. Perencanaan Kebutuhan',
    '2. Pengadaan / Penerimaan',
    '3. Registrasi & Label QR',
    '4. Penempatan & Peminjaman',
    '5. Pemeliharaan & Stock Opname',
    '6. Penghapusan (Soft-Delete)',
  ];

  return (
    <div className="space-y-6">
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Hub Terpadu: SIM-ASET UNUGHA &amp; Ghani Jasa Secsion</h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Berjalan 100% di cloud <strong>Vercel + Supabase</strong> tanpa Docker. Mengintegrasikan Modul Praktikum
              &amp; Dokumen Desain Sistem UNUGHA Cilacap dengan portal jasa WebApp <code>app.syifanur.my.id</code>.
            </p>
          </div>
          <Link to="/jasa" className="inline-flex items-center gap-1.5 bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2 rounded-lg text-xs font-semibold">
            <Briefcase className="w-4 h-4" /> Buka Portal Jasa WebApp
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Aset Aktif UNUGHA</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{activeAssets.length}</p>
            <p className="text-[11px] text-emerald-700">{tersedia} berstatus Tersedia</p>
          </div>
          <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200">
            <p className="text-xs text-emerald-700">Total Nilai Aset</p>
            <p className="text-lg font-bold text-emerald-900 mt-1">{formatRupiah(totalNilai)}</p>
            <p className="text-[11px] text-emerald-700">{loans.length} transaksi peminjaman</p>
          </div>
          <div className="p-4 rounded-lg bg-sky-50 border border-sky-200">
            <p className="text-xs text-sky-700">Order Ghani Jasa</p>
            <p className="text-2xl font-bold text-sky-900 mt-1">{orders.length} Proyek</p>
            <p className="text-[11px] text-sky-700">Sinkron Supabase</p>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Akumulasi Nilai Jasa</p>
            <p className="text-lg font-bold text-slate-900 mt-1">{formatRupiah(totalOrderNilai)}</p>
            <p className="text-[11px] text-slate-500">app.syifanur.my.id</p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {checklists.map((item, idx) => {
          const IconComp = item.icon;
          return (
            <div key={idx} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800"><IconComp className="w-5 h-5" /></div>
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
            <div key={i} className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs font-medium text-emerald-900">{step}</div>
          ))}
        </div>
      </section>
    </div>
  );
}