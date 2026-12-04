import React from 'react';
import { Package, CheckCircle2, ArrowRightLeft, Wrench, ShieldAlert, ArrowUpRight } from 'lucide-react';
import CanvaStatRings from '../components/CanvaStatRings';
import AssetDonutChart from '../components/AssetDonutChart';
import { formatRupiah } from '../utils/assetCode';

export default function Dashboard({ assets, loans, audits, orders, dark, onNavigate }) {
  const activeAssets = assets.filter((a) => a.is_active);
  const tersedia = activeAssets.filter((a) => a.status === 'Tersedia').length;
  const dipinjam = activeAssets.filter((a) => a.status === 'Dipinjam').length;
  const pemeliharaan = activeAssets.filter((a) => a.status === 'Dalam Pemeliharaan').length;
  const totalNilai = activeAssets.reduce((sum, a) => sum + Number(a.nilai_perolehan || 0), 0);
  const cardCls = dark ? 'bg-slate-900 border-slate-800 hover:border-emerald-500/60 text-slate-100' : 'bg-white border-slate-200 hover:border-emerald-400 text-slate-900';

  const kpis = [
    { label: 'Total Aset Aktif', value: activeAssets.length, sub: formatRupiah(totalNilai), icon: Package, badge: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30', tab: 'aset' },
    { label: 'Siap Dipinjam', value: tersedia, sub: 'Kondisi layak operasi', icon: CheckCircle2, badge: 'bg-teal-500/15 text-teal-500 border-teal-500/30', tab: 'aset' },
    { label: 'Sedang Dipinjam', value: dipinjam, sub: `${loans.filter((l) => l.status_peminjaman === 'Dipinjam').length} transaksi berjalan`, icon: ArrowRightLeft, badge: 'bg-amber-500/15 text-amber-500 border-amber-500/30', tab: 'transaksi' },
    { label: 'Servis & Order Jasa', value: pemeliharaan + orders.length, sub: `${pemeliharaan} servis | ${orders.length} WebCraft`, icon: Wrench, badge: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30', tab: 'webcraft' }
  ];

  return (
    <div className="space-y-6">
      <CanvaStatRings onNavigate={onNavigate} />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <button key={k.label} type="button" onClick={() => onNavigate(k.tab)} className={`text-left rounded-2xl border p-5 transition group cursor-pointer shadow-sm ${cardCls}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">{k.label}</span>
                <span className={`p-2 rounded-xl border ${k.badge}`}><Icon className="w-4 h-4" /></span>
              </div>
              <div className="flex items-baseline justify-between mt-3">
                <span className="text-3xl font-extrabold tabular-nums">{k.value}</span>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 transition" />
              </div>
              <div className="text-xs text-slate-400 mt-1">{k.sub}</div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`lg:col-span-2 rounded-2xl border p-5 shadow-sm ${dark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold flex items-center gap-2 text-sm"><ShieldAlert className="w-4 h-4 text-emerald-500" />Audit Trail Real-Time (Append-Only RLS)</h3>
            <button type="button" onClick={() => onNavigate('opname')} className="text-xs font-bold text-emerald-500 hover:underline cursor-pointer">Matriks RLS -&gt;</button>
          </div>
          <div className="space-y-2.5">
            {audits.slice(0, 5).map((log) => (
              <div key={log.id} className={`p-3 rounded-xl border text-xs flex justify-between gap-3 ${dark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200/80'}`}>
                <div>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 font-bold mr-2">{log.aksi}</span>
                  <span className="font-mono font-bold">{log.entitas_id}</span>
                  <div className="text-slate-400 mt-1">{log.aktor} ({log.role_aktor}) - {log.ringkasan}</div>
                </div>
                <span className="text-slate-400 whitespace-nowrap font-mono">{log.waktu}</span>
              </div>
            ))}
          </div>
        </div>
        <AssetDonutChart assets={assets} dark={dark} />
      </div>
    </div>
  );
}