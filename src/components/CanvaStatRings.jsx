import React from 'react';
import { TrendingUp, Users, RefreshCw, Award, Sparkles, Activity } from 'lucide-react';

const CANVA_METRICS = [
  { id: 'proyek', title: 'Keberhasilan Proyek', percent: 95, desc: 'Mencapai target dengan efisiensi tinggi dan hasil optimal.', stroke: '#10b981', pill: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30', icon: TrendingUp },
  { id: 'pengguna', title: 'Pertumbuhan Pengguna', percent: 85, desc: 'Pengguna baru terdaftar hanya dalam enam bulan.', stroke: '#38bdf8', pill: 'bg-sky-500/15 text-sky-300 border-sky-400/30', icon: Users },
  { id: 'retensi', title: 'Tingkat Retensi', percent: 90, desc: 'Mempertahankan pelanggan melalui layanan berkualitas dan dukungan.', stroke: '#818cf8', pill: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30', icon: RefreshCw },
  { id: 'kepuasan', title: 'Kepuasan Pelanggan', percent: 98, desc: '98% pelanggan mengapresiasi layanan kami berdasarkan survei terbaru.', stroke: '#f59e0b', pill: 'bg-amber-500/15 text-amber-300 border-amber-400/30', icon: Award }
];

const TREND_POINTS = [
  { bulan: 'Jun', nilai: 68 },
  { bulan: 'Jul', nilai: 75 },
  { bulan: 'Agu', nilai: 82 },
  { bulan: 'Sep', nilai: 88 },
  { bulan: 'Okt', nilai: 93 },
  { bulan: 'Nov', nilai: 98 }
];

function RadialRing({ percent, stroke }) {
  const r = 36;
  const c = 2 * Math.PI * r;
  const offset = c - (percent / 100) * c;
  return (
    <div className="relative w-22 h-22 shrink-0">
      <svg className="w-22 h-22 -rotate-90" viewBox="0 0 92 92">
        <circle cx="46" cy="46" r={r} stroke="#1e293b" strokeWidth="7.5" fill="none" />
        <circle cx="46" cy="46" r={r} stroke={stroke} strokeWidth="7.5" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-lg font-extrabold text-white tabular-nums">{percent}%</span>
      </div>
    </div>
  );
}

export default function CanvaStatRings({ onNavigate }) {
  return (
    <section className="rounded-3xl bg-gradient-to-br from-[#080C14] via-[#0E1729] to-[#062922] p-6 sm:p-8 text-white shadow-2xl border border-slate-800 relative overflow-hidden">
      <div className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
      <div className="absolute -left-24 -bottom-24 w-80 h-80 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />

      <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-800/90">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            app.syifanur.my.id | STATISTIK KINERJA &amp; DAMPAK TERKINI
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
            Enterprise Platform: SIM-ASET UNUGHA &amp; WebCraft Agency
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl">
            Arsitektur 100% Cloud Serverless (Vercel + Supabase RLS + Clean Architecture UNUGHA) tanpa Docker. Online 24/7, mendukung Offline PWA, dan siap audit secara real-time.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onNavigate('aset')} className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs cursor-pointer transition shadow-lg shadow-emerald-950">
            + Kelola Inventaris Aset
          </button>
          <button type="button" onClick={() => onNavigate('webcraft')} className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs cursor-pointer transition">
            Portal WebCraft 5-Role
          </button>
        </div>
      </div>

      <div className="relative grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">
        {CANVA_METRICS.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.id} className="rounded-2xl bg-slate-900/85 border border-slate-800 hover:border-slate-600 p-4 flex flex-col justify-between gap-3 transition">
              <div className="flex items-center gap-3">
                <RadialRing percent={m.percent} stroke={m.stroke} />
                <div className="min-w-0">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold mb-1.5 ${m.pill}`}>
                    <Icon className="w-3 h-3" />Dampak Terkini
                  </span>
                  <h3 className="font-bold text-sm text-white leading-snug">{m.title}</h3>
                </div>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed border-t border-slate-800/90 pt-2.5">{m.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="relative mt-5 rounded-2xl bg-slate-900/70 border border-slate-800 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
            <Activity className="w-4 h-4" />Tren Efisiensi &amp; Kepatuhan Audit 6 Bulan Terakhir
          </div>
          <p className="text-[11px] text-slate-400">
            Lonjakan stabil dari 68% ke 98% sejak transisi penuh ke Vercel Serverless + Supabase RLS tanpa Docker.
          </p>
        </div>
        <div className="flex items-end gap-3 h-16 w-full md:w-auto justify-between md:justify-end">
          {TREND_POINTS.map((p) => (
            <div key={p.bulan} className="flex flex-col items-center gap-1">
              <span className="text-[10px] font-bold text-emerald-300 tabular-nums">{p.nilai}%</span>
              <div className="w-7 sm:w-9 rounded-t-lg bg-gradient-to-t from-emerald-600 to-teal-300" style={{ height: `${Math.round(p.nilai * 0.42)}px` }} />
              <span className="text-[10px] text-slate-400">{p.bulan}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}