import React from 'react';
import { TrendingUp, Users, RefreshCw, Award, Sparkles, Bot, PhoneCall, Images } from 'lucide-react';
import { WA_PHONE_DISPLAY, openWhatsAppUrl } from '../utils/assetCode';

function RadialRing({ percent, stroke }) {
  const r = 35;
  const c = 2 * Math.PI * r;
  const offset = c - (percent / 100) * c;
  return (
    <div className="relative w-21 h-21 shrink-0 animate-float">
      <svg className="w-21 h-21 -rotate-90" viewBox="0 0 90 90">
        <circle cx="45" cy="45" r={r} stroke="#1e293b" strokeWidth="7.5" fill="none" />
        <circle cx="45" cy="45" r={r} stroke={stroke} strokeWidth="7.5" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-lg font-extrabold text-white tabular-nums">{percent}%</span>
      </div>
    </div>
  );
}

export default function CanvaAgencyHero({ lang, activeRole, onNavigate, onOpenAi }) {
  const isEn = lang === 'EN';
  const roleThemes = {
    super_admin: 'from-[#070B14] via-[#1E1B4B] to-[#064E3B]',
    project_manager: 'from-[#070B14] via-[#0C4A6E] to-[#1E1B4B]',
    developer: 'from-[#070B14] via-[#064E3B] to-[#0F172A]',
    finance: 'from-[#070B14] via-[#451A03] to-[#1E1B4B]',
    klien_portal: 'from-[#070B14] via-[#172554] to-[#064E3B]'
  };
  const metrics = [
    { id: 'proyek', title: isEn ? 'Project Success Rate' : 'Keberhasilan Proyek', percent: 95, desc: isEn ? 'Delivered on-time with enterprise QA.' : 'Mencapai target dengan efisiensi tinggi dan hasil optimal.', stroke: '#10b981', pill: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30', icon: TrendingUp },
    { id: 'pengguna', title: isEn ? 'Active User Growth' : 'Pertumbuhan Pengguna', percent: 85, desc: isEn ? 'New clients & users in 6 months.' : 'Pengguna baru terdaftar hanya dalam enam bulan.', stroke: '#38bdf8', pill: 'bg-sky-500/15 text-sky-300 border-sky-400/30', icon: Users },
    { id: 'retensi', title: isEn ? 'Client Retention' : 'Tingkat Retensi', percent: 90, desc: isEn ? 'Backed by 24/7 AI & human SLA.' : 'Mempertahankan pelanggan melalui layanan berkualitas.', stroke: '#818cf8', pill: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30', icon: RefreshCw },
    { id: 'kepuasan', title: isEn ? 'Customer Satisfaction' : 'Kepuasan Pelanggan', percent: 98, desc: isEn ? '98% CSAT across enterprise deployments.' : '98% pelanggan mengapresiasi layanan kami.', stroke: '#f59e0b', pill: 'bg-amber-500/15 text-amber-300 border-amber-400/30', icon: Award }
  ];

  return (
    <section className={`rounded-3xl bg-gradient-to-br ${roleThemes[activeRole] || roleThemes.super_admin} animate-aurora p-6 sm:p-8 text-white shadow-2xl border border-slate-800 relative overflow-hidden`}>
      <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-emerald-300 text-[11px] font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            GHANI JASA SECSION v8.0 | ACTIVE ROLE: {activeRole.replace('_', ' ').toUpperCase()}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
            {isEn ? 'Global Serverless WebApp Agency + AI Support Copilot' : 'Super WebApp Jasa Pembuatan Aplikasi + AI Support 24/7'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 mt-2 max-w-2xl">
            {isEn
              ? 'Animated multi-role workspace, AI Support for every role, visual product gallery, E-Signature BAST/MSA, Agile Kanban, and AES-256 Vault running 100% No-Docker.'
              : 'Dilengkapi animasi sinematik di semua 5 role, AI Support untuk pelanggan & tim internal, Galeri Gambar Hasil Produk nyata, E-Sign BAST, dan Vault AES-256 tanpa Docker.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onNavigate('produk')} className="px-4 py-2.5 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition hover:scale-105">
            <Images className="w-4 h-4 text-indigo-600" />Galeri Hasil Produk
          </button>
          <button type="button" onClick={onOpenAi} className="px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition hover:scale-105">
            <Bot className="w-4 h-4" />Tanya AI Support
          </button>
          <button type="button" onClick={() => openWhatsAppUrl(`Halo Ghani Jasa Secsion (${WA_PHONE_DISPLAY}), saya ingin konsultasi pembuatan WebApp.`)} className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition hover:scale-105">
            <PhoneCall className="w-4 h-4" />WA {WA_PHONE_DISPLAY}
          </button>
        </div>
      </div>

      <div className="relative grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.id} className="card-lift rounded-2xl bg-slate-950/60 backdrop-blur border border-white/10 hover:border-emerald-400/50 p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center gap-3">
                <RadialRing percent={m.percent} stroke={m.stroke} />
                <div className="min-w-0">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold mb-1.5 ${m.pill}`}><Icon className="w-3 h-3" />KPI Live</span>
                  <h3 className="font-bold text-sm text-white leading-snug">{m.title}</h3>
                </div>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed border-t border-white/10 pt-2.5">{m.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}