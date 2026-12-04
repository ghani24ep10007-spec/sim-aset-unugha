import React, { useState, useMemo } from 'react';
import { Rocket, Upload, Download, Printer, CheckCircle2, TrendingUp, Target, Layers } from 'lucide-react';
import { formatMoney, loadPersisted } from '../utils/assetCode';
import { exportToCsv, parseSimpleCsv } from '../utils/csvExport';

const INIT_BMC = {
  keyPartners: 'Cloudflare Pages, Vercel Serverless, Supabase PostgreSQL, UNUGHA Cilacap, Komunitas UMKM Banyumas-Cilacap',
  keyActivities: 'Rekayasa WebApp 100% No-Docker, Audit Keamanan RLS, Integrasi POS & SIM-ASET, Layanan SLA 24/7',
  keyResources: 'Arsitektur Hybrid Dual-Laptop Rp 0 VPS, AI Coding Factory, Template Clean Architecture UNUGHA',
  valuePropositions: 'WebApp Bisnis & Sistem Informasi kelas industri, online 24/7 tanpa biaya sewa VPS, DP 50% transparan, AI Support 24/7',
  customerRelationships: 'Portal Klien 5-Milestone, Live Chat Revisi, E-Signature BAST, Konsultasi WA 0895-6226-68417',
  channels: 'Google Search SEO (.my.id), Bio-Link Katalog, Instagram/TikTok/LinkedIn, Referensi Kampus & UMKM',
  customerSegments: 'UMKM Kuliner & Ritel, Klinik/Jasa Lokal, Instansi Pendidikan/Kampus, Startup & Klien Remote Global',
  costStructure: 'Domain .my.id Tahunan, Waktu Engineering & QA, Listrik Node Lokal (Biaya VPS Cloud Rp 0/Bulan)',
  revenueStreams: 'Jasa Pembuatan WebApp (Rp 1,5 jt - Rp 15 jt), Retainer Maintenance SLA, Custom Integrasi API & Pelatihan'
};

const INIT_SWOT = {
  strengths: 'Biaya infrastruktur Rp 0/bulan (Serverless), portofolio 9 WebApp live terverifikasi QA, keamanan Strict RLS & AES-256.',
  weaknesses: 'Kapasitas pengerjaan paralel masih bergantung pada tim inti, butuh otomatisasi pemasaran organik Google Search.',
  opportunities: 'Digitalisasi ribuan UMKM Cilacap-Jateng, kebutuhan sistem inventaris kampus/instansi, pasar klien remote USD.',
  threats: 'Perang harga jasa website template murah dan perubahan limit paket gratis penyedia cloud.'
};

const INIT_FIN = {
  capex: 12000000,
  pricePerProject: 5500000,
  directCostPerProject: 1650000,
  projectsPerMonth: 3,
  fixedOpexPerMonth: 2500000
};

export default function TechnoPlanning({ activeRole, dark, lang, currency, onAudit }) {
  const isEn = lang === 'EN';
  const canEdit = activeRole !== 'klien_portal';
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  const [bmc, setBmc] = useState(() => loadPersisted('ghani_techno_bmc_v1', INIT_BMC));
  const [swot, setSwot] = useState(() => loadPersisted('ghani_techno_swot_v1', INIT_SWOT));
  const [fin, setFin] = useState(() => loadPersisted('ghani_techno_fin_v1', INIT_FIN));
  const [note, setNote] = useState('');

  const updateBmc = (k, v) => {
    const next = { ...bmc, [k]: v };
    setBmc(next);
    try { localStorage.setItem('ghani_techno_bmc_v1', JSON.stringify(next)); } catch {}
  };
  const updateSwot = (k, v) => {
    const next = { ...swot, [k]: v };
    setSwot(next);
    try { localStorage.setItem('ghani_techno_swot_v1', JSON.stringify(next)); } catch {}
  };
  const updateFin = (k, v) => {
    const next = { ...fin, [k]: Math.max(0, Number(v || 0)) };
    setFin(next);
    try { localStorage.setItem('ghani_techno_fin_v1', JSON.stringify(next)); } catch {}
  };

  const metrics = useMemo(() => {
    const unitMargin = Math.max(1, fin.pricePerProject - fin.directCostPerProject);
    const bepUnits = Math.ceil(fin.fixedOpexPerMonth / unitMargin);
    const monthlyRev = fin.pricePerProject * fin.projectsPerMonth;
    const monthlyNet = unitMargin * fin.projectsPerMonth - fin.fixedOpexPerMonth;
    const annualNet = monthlyNet * 12;
    const roi12 = fin.capex > 0 ? Math.round(((annualNet - fin.capex) / fin.capex) * 100) : 0;
    const payback = monthlyNet > 0 ? (fin.capex / monthlyNet).toFixed(1) : 'N/A';

    const series = [];
    let cum = -fin.capex;
    for (let m = 1; m <= 12; m++) {
      cum += monthlyNet;
      series.push({ bulan: `B${m}`, net: monthlyNet, cum });
    }
    const maxAbs = Math.max(1, ...series.map((s) => Math.abs(s.cum)));
    return { unitMargin, bepUnits, monthlyRev, monthlyNet, annualNet, roi12, payback, series, maxAbs };
  }, [fin]);

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const txt = String(reader.result || '');
      try {
        if (file.name.toLowerCase().endsWith('.json')) {
          const obj = JSON.parse(txt);
          if (obj.bmc) { setBmc({ ...bmc, ...obj.bmc }); localStorage.setItem('ghani_techno_bmc_v1', JSON.stringify({ ...bmc, ...obj.bmc })); }
          if (obj.swot) { setSwot({ ...swot, ...obj.swot }); localStorage.setItem('ghani_techno_swot_v1', JSON.stringify({ ...swot, ...obj.swot })); }
          if (obj.fin) { setFin({ ...fin, ...obj.fin }); localStorage.setItem('ghani_techno_fin_v1', JSON.stringify({ ...fin, ...obj.fin })); }
          setNote(`Berhasil impor rencana Technopreneurship dari ${file.name}!`);
        } else {
          const rows = parseSimpleCsv(txt);
          const nextBmc = { ...bmc };
          rows.forEach((r) => {
            const key = r.blok || r.block || r.key;
            const val = r.isi || r.content || r.value;
            if (key && val && Object.prototype.hasOwnProperty.call(nextBmc, key)) nextBmc[key] = val;
          });
          setBmc(nextBmc);
          localStorage.setItem('ghani_techno_bmc_v1', JSON.stringify(nextBmc));
          setNote(`Berhasil impor ${rows.length} baris BMC dari ${file.name}!`);
        }
        if (onAudit) onAudit('TECHNO_IMPORT', file.name, 'Impor rencana bisnis BMC/Feasibility');
      } catch {
        setNote(`Format ${file.name} tidak valid. Gunakan JSON atau CSV.`);
      }
    };
    reader.readAsText(file);
  };

  const handleExportCsv = () => {
    const rows = [
      ...Object.entries(bmc).map(([k, v]) => ({ Bagian: 'BMC', Blok: k, Isi: v })),
      ...Object.entries(swot).map(([k, v]) => ({ Bagian: 'SWOT', Blok: k, Isi: v })),
      { Bagian: 'FEASIBILITY', Blok: 'BEP_Proyek_Per_Bulan', Isi: `${metrics.bepUnits} proyek/bulan` },
      { Bagian: 'FEASIBILITY', Blok: 'Payback_Period', Isi: `${metrics.payback} bulan` },
      { Bagian: 'FEASIBILITY', Blok: 'ROI_12_Bulan', Isi: `${metrics.roi12}%` }
    ];
    exportToCsv(`technopreneurship-bmc-roi-${new Date().toISOString().slice(0, 10)}.csv`, rows);
    if (onAudit) onAudit('TECHNO_EXPORT_CSV', 'BMC-SWOT-ROI', 'Export rencana bisnis ke CSV');
  };

  const bmcFields = [
    ['keyPartners', '1. Key Partners'],
    ['keyActivities', '2. Key Activities'],
    ['keyResources', '3. Key Resources'],
    ['valuePropositions', '4. Value Propositions'],
    ['customerRelationships', '5. Customer Relationships'],
    ['channels', '6. Channels'],
    ['customerSegments', '7. Customer Segments'],
    ['costStructure', '8. Cost Structure'],
    ['revenueStreams', '9. Revenue Streams']
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold mb-1">
            <Rocket className="w-3 h-3" />SPRINT B: TECHNOPRENEURSHIP &amp; FEASIBILITY PLANNER
          </span>
          <h2 className="text-xl font-extrabold">
            {isEn ? 'Business Model Canvas (9-Block), SWOT & ROI Feasibility' : 'Perencanaan Technopreneurship: BMC 9-Blok, SWOT & Kelayakan ROI/BEP'}
          </h2>
          <p className="text-xs text-slate-400">
            Rancang strategi bisnis digital Anda atau calon klien UMKM, hitung Break-Even Point (BEP), dan cetak laporan kelayakan usaha ke PDF.
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          {canEdit && (
            <label className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-4 h-4" />Impor JSON / CSV
              <input type="file" accept=".json,.csv" onChange={handleImport} className="hidden" />
            </label>
          )}
          <button type="button" onClick={handleExportCsv} className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Download className="w-4 h-4" />Export CSV
          </button>
          <button type="button" onClick={() => window.print()} className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Printer className="w-4 h-4" />Cetak Pitch PDF
          </button>
        </div>
      </div>

      {note && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-400 font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />{note}
        </div>
      )}

      {/* 4 KARTU KELAYAKAN BISNIS (FEASIBILITY KPI) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className={`card-lift rounded-2xl border p-4 ${boxCls}`}>
          <div className="text-[11px] font-bold text-slate-400 uppercase">Break-Even Point (BEP)</div>
          <div className="text-2xl font-extrabold text-cyan-400 mt-1 tabular-nums">{metrics.bepUnits} Proyek / Bln</div>
          <div className="text-[11px] text-slate-400 mt-1">Margin/Proyek: {formatMoney(metrics.unitMargin, currency)}</div>
        </div>
        <div className={`card-lift rounded-2xl border p-4 ${boxCls}`}>
          <div className="text-[11px] font-bold text-slate-400 uppercase">Laba Bersih / Bulan</div>
          <div className={`text-2xl font-extrabold mt-1 tabular-nums ${metrics.monthlyNet >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>{formatMoney(metrics.monthlyNet, currency)}</div>
          <div className="text-[11px] text-slate-400 mt-1">Omzet/Bln: {formatMoney(metrics.monthlyRev, currency)}</div>
        </div>
        <div className={`card-lift rounded-2xl border p-4 ${boxCls}`}>
          <div className="text-[11px] font-bold text-slate-400 uppercase">Payback Period</div>
          <div className="text-2xl font-extrabold text-indigo-400 mt-1 tabular-nums">{metrics.payback} Bulan</div>
          <div className="text-[11px] text-slate-400 mt-1">Modal Awal: {formatMoney(fin.capex, currency)}</div>
        </div>
        <div className={`card-lift rounded-2xl border p-4 ${boxCls}`}>
          <div className="text-[11px] font-bold text-slate-400 uppercase">Proyeksi ROI (12 Bln)</div>
          <div className="text-2xl font-extrabold text-amber-400 mt-1 tabular-nums">{metrics.roi12}%</div>
          <div className="text-[11px] text-slate-400 mt-1">Laba 1 Thn: {formatMoney(metrics.annualNet, currency)}</div>
        </div>
      </div>

      {/* SIMULATOR KELAYAKAN + GRAFIK SVG KUMULATIF 12 BULAN */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`rounded-2xl border p-5 space-y-3 ${boxCls}`}>
          <h3 className="font-bold text-sm flex items-center gap-2"><TrendingUp className="w-4 h-4 text-emerald-500" />Parameter Kelayakan Finansial (Feasibility)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div><label className="block text-slate-400 font-bold mb-1">Modal Awal / Capex (Rp)</label><input type="number" disabled={!canEdit} value={fin.capex} onChange={(e) => updateFin('capex', e.target.value)} className={`w-full rounded-xl border px-3 py-2 ${inpCls}`} /></div>
            <div><label className="block text-slate-400 font-bold mb-1">Harga Jual / Proyek (Rp)</label><input type="number" disabled={!canEdit} value={fin.pricePerProject} onChange={(e) => updateFin('pricePerProject', e.target.value)} className={`w-full rounded-xl border px-3 py-2 ${inpCls}`} /></div>
            <div><label className="block text-slate-400 font-bold mb-1">Biaya Langsung / Proyek (Rp)</label><input type="number" disabled={!canEdit} value={fin.directCostPerProject} onChange={(e) => updateFin('directCostPerProject', e.target.value)} className={`w-full rounded-xl border px-3 py-2 ${inpCls}`} /></div>
            <div><label className="block text-slate-400 font-bold mb-1">Target Proyek / Bulan</label><input type="number" min="1" disabled={!canEdit} value={fin.projectsPerMonth} onChange={(e) => updateFin('projectsPerMonth', e.target.value)} className={`w-full rounded-xl border px-3 py-2 ${inpCls}`} /></div>
            <div className="sm:col-span-2"><label className="block text-slate-400 font-bold mb-1">Biaya Operasional Tetap / Bulan (Rp)</label><input type="number" disabled={!canEdit} value={fin.fixedOpexPerMonth} onChange={(e) => updateFin('fixedOpexPerMonth', e.target.value)} className={`w-full rounded-xl border px-3 py-2 ${inpCls}`} /></div>
          </div>
        </div>

        <div className={`rounded-2xl border p-5 space-y-3 ${boxCls}`}>
          <h3 className="font-bold text-sm flex items-center gap-2"><Target className="w-4 h-4 text-cyan-400" />Grafik Kurva Kas Kumulatif &amp; Balik Modal 12 Bulan (SVG)</h3>
          <svg viewBox="0 0 580 220" className="w-full rounded-2xl bg-[#060b16] border border-slate-800">
            <line x1="20" y1="125" x2="560" y2="125" stroke="#334155" strokeDasharray="4 4" />
            {metrics.series.map((s, idx) => {
              const x = 28 + idx * 44;
              const h = Math.max(6, Math.round((Math.abs(s.cum) / metrics.maxAbs) * 92));
              const y = s.cum >= 0 ? 125 - h : 125;
              const fill = s.cum >= 0 ? '#10b981' : '#f43f5e';
              return (
                <g key={s.bulan}>
                  <rect x={x} y={y} width="26" height={h} rx="5" fill={fill} />
                  <text x={x + 13} y="206" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="Segoe UI">{s.bulan}</text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* BUSINESS MODEL CANVAS (BMC) 9-BLOK INTERAKTIF */}
      <div className={`rounded-3xl border p-5 space-y-4 ${boxCls}`}>
        <h3 className="font-extrabold text-sm flex items-center gap-2"><Layers className="w-4 h-4 text-indigo-400" />Business Model Canvas (9-Blok Interaktif)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
          {bmcFields.map(([key, label]) => (
            <div key={key} className={`p-3.5 rounded-2xl border ${dark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <label className="block font-extrabold text-indigo-400 mb-1.5">{label}</label>
              <textarea
                rows="3"
                disabled={!canEdit}
                value={bmc[key]}
                onChange={(e) => updateBmc(key, e.target.value)}
                className={`w-full rounded-xl border p-2 text-xs leading-relaxed ${inpCls}`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* ANALISIS SWOT 4-KUADRAN */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {[
          ['strengths', 'Strengths (Kekuatan)', 'border-emerald-500/40 text-emerald-400'],
          ['weaknesses', 'Weaknesses (Kelemahan)', 'border-amber-500/40 text-amber-400'],
          ['opportunities', 'Opportunities (Peluang)', 'border-cyan-500/40 text-cyan-400'],
          ['threats', 'Threats (Ancaman)', 'border-rose-500/40 text-rose-400']
        ].map(([k, lbl, accent]) => (
          <div key={k} className={`rounded-2xl border p-4 ${boxCls} ${accent.split(' ')[0]}`}>
            <label className={`block font-extrabold mb-2 ${accent.split(' ')[1]}`}>{lbl}</label>
            <textarea rows="3" disabled={!canEdit} value={swot[k]} onChange={(e) => updateSwot(k, e.target.value)} className={`w-full rounded-xl border p-2.5 text-xs ${inpCls}`} />
          </div>
        ))}
      </div>
    </div>
  );
}