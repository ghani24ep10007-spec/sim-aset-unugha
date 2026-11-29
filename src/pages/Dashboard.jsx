import React from 'react';
import { Package, CheckCircle2, ArrowRightLeft, Wrench, ShieldAlert, Globe } from 'lucide-react';
import { formatRupiah } from '../utils/assetCode';

export default function Dashboard({ assets, loans, audits, orders, onNavigate }) {
  const activeAssets = assets.filter((a) => a.is_active);
  const tersedia = activeAssets.filter((a) => a.status === 'Tersedia').length;
  const dipinjam = activeAssets.filter((a) => a.status === 'Dipinjam').length;
  const pemeliharaan = activeAssets.filter((a) => a.status === 'Dalam Pemeliharaan').length;
  const totalNilai = activeAssets.reduce((sum, a) => sum + Number(a.nilai_perolehan || 0), 0);

  const cards = [
    { label: 'Total Aset Aktif', value: activeAssets.length, sub: formatRupiah(totalNilai), icon: Package, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
    { label: 'Aset Tersedia', value: tersedia, sub: 'Siap dipinjam unit', icon: CheckCircle2, color: 'text-teal-700 bg-teal-50 border-teal-200' },
    { label: 'Sedang Dipinjam', value: dipinjam, sub: `${loans.filter((l) => l.status_peminjaman === 'Dipinjam').length} transaksi aktif`, icon: ArrowRightLeft, color: 'text-amber-700 bg-amber-50 border-amber-200' },
    { label: 'Pemeliharaan', value: pemeliharaan, sub: 'Work order / servis', icon: Wrench, color: 'text-rose-700 bg-rose-50 border-rose-200' }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-800 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-white/15 border border-white/25 mb-2">
            Single Source of Truth | SIMASET-UNUGHA-DES-001
          </span>
          <h2 className="text-2xl font-bold">Ringkasan Eksekutif Aset Kampus & Portal Jasa</h2>
          <p className="text-sm text-emerald-100 mt-1 max-w-2xl">
            Terintegrasi penuh tanpa Docker: Frontend React + Vite, Backend Vercel Serverless (/api/*), dan basis data Supabase PostgreSQL dengan Row Level Security (RLS) ketat.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('aset')}
            className="px-4 py-2.5 rounded-xl bg-white text-emerald-900 font-semibold text-sm hover:bg-emerald-50 cursor-pointer"
          >
            Kelola Aset & CSV
          </button>
          <button
            type="button"
            onClick={() => onNavigate('webcraft')}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-500 flex items-center gap-2 cursor-pointer"
          >
            <Globe className="w-4 h-4" />
            Buka WebCraft Agency ({orders.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className={`rounded-2xl border p-5 bg-white shadow-sm`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{c.label}</span>
                <span className={`p-2 rounded-xl border ${c.color}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="text-3xl font-bold text-slate-900 mt-3">{c.value}</div>
              <div className="text-xs text-slate-500 mt-1">{c.sub}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-emerald-700" />
            Audit Trail Terbaru (Append-Only)
          </h3>
          <div className="space-y-2.5">
            {audits.slice(0, 5).map((log) => (
              <div key={log.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between gap-3">
                <div>
                  <span className="font-bold text-emerald-800">{log.aksi}</span>
                  <span className="text-slate-500"> pada </span>
                  <span className="font-mono text-slate-700">{log.entitas_id}</span>
                  <div className="text-slate-500 mt-0.5">{log.aktor} ({log.role_aktor}) - {log.ringkasan}</div>
                </div>
                <span className="text-slate-400 whitespace-nowrap">{log.waktu}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-3">Kepatuhan Arsitektur & Keamanan</h3>
          <ul className="space-y-2 text-xs text-slate-600">
            <li className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
              <strong className="text-emerald-900">Kode Permanen:</strong> Format <code className="font-mono">UGH-[KAT]-[TAHUN]-[URUT]</code> anti-duplikat &amp; anti-pakai ulang.
            </li>
            <li className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
              <strong className="text-emerald-900">Soft-Delete Wajib:</strong> Penghapusan fisik diblokir trigger SQL; histori tetap bisa diaudit.
            </li>
            <li className="p-2.5 rounded-lg bg-indigo-50 border border-indigo-200">
              <strong className="text-indigo-900">Migrasi WebCraft 8085:</strong> 5 Role, Kalkulator Split Invoice DP 50%, 5 Milestone, &amp; Vault AES-256 berjalan di Vercel Serverless tanpa Docker.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}