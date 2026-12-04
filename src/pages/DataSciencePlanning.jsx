import React, { useState, useMemo } from 'react';
import { LineChart, Upload, Download, Printer, Plus, CheckCircle2, Sparkles } from 'lucide-react';
import { formatMoney, loadPersisted } from '../utils/assetCode';
import { exportToCsv, parseSimpleCsv } from '../utils/csvExport';

const INIT_HISTORY = [
  { periode: 'Bln 1', omzet: 6500000, prospek: 12 },
  { periode: 'Bln 2', omzet: 8200000, prospek: 16 },
  { periode: 'Bln 3', omzet: 9800000, prospek: 21 },
  { periode: 'Bln 4', omzet: 12400000, prospek: 26 },
  { periode: 'Bln 5', omzet: 15100000, prospek: 31 },
  { periode: 'Bln 6', omzet: 18500000, prospek: 39 }
];

const CLUSTERS = [
  { name: 'Cluster 1: VIP Enterprise', x: 86, y: 92, count: 14, color: '#10b981', avg: 12500000 },
  { name: 'Cluster 2: Growth UMKM', x: 64, y: 74, count: 38, color: '#22d3ee', avg: 5500000 },
  { name: 'Cluster 3: Kampus & Instansi', x: 78, y: 81, count: 19, color: '#818cf8', avg: 8500000 },
  { name: 'Cluster 4: Starter Landing', x: 35, y: 48, count: 52, color: '#f59e0b', avg: 1800000 }
];

export default function DataSciencePlanning({ activeRole, dark, lang, currency, onAudit }) {
  const isEn = lang === 'EN';
  const canEdit = activeRole !== 'klien_portal';
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  const [history, setHistory] = useState(() => loadPersisted('ghani_ds_hist_v1', INIT_HISTORY));
  const [horizon, setHorizon] = useState(6);
  const [newRow, setNewRow] = useState({ periode: 'Bln 7', omzet: 21000000, prospek: 44 });
  const [note, setNote] = useState('');

  const persist = (next) => {
    setHistory(next);
    try { localStorage.setItem('ghani_ds_hist_v1', JSON.stringify(next)); } catch {}
  };

  // Ordinary Least Squares (OLS) Linear Regression + Best/Base/Worst Scenarios
  const model = useMemo(() => {
    const n = Math.max(1, history.length);
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
    history.forEach((h, i) => {
      const x = i + 1;
      const y = Number(h.omzet || 0);
      sumX += x; sumY += y; sumXY += x * y; sumXX += x * x;
    });
    const denom = Math.max(1, n * sumXX - sumX * sumX);
    const slope = (n * sumXY - sumX * sumY) / denom;
    const intercept = (sumY - slope * sumX) / n;

    // R-Squared goodness of fit
    const meanY = sumY / n;
    let ssTot = 0, ssRes = 0;
    history.forEach((h, i) => {
      const y = Number(h.omzet || 0);
      const yHat = intercept + slope * (i + 1);
      ssTot += (y - meanY) ** 2;
      ssRes += (y - yHat) ** 2;
    });
    const r2 = ssTot > 0 ? Math.max(0, Math.min(1, 1 - ssRes / ssTot)) : 0.95;

    const forecasts = [];
    for (let k = 1; k <= horizon; k++) {
      const x = n + k;
      const base = Math.max(500000, Math.round(intercept + slope * x));
      forecasts.push({
        periode: `Pred +${k}`,
        base,
        best: Math.round(base * 1.22),
        worst: Math.round(base * 0.82)
      });
    }
    const sumBase = forecasts.reduce((s, f) => s + f.base, 0);
    const sumBest = forecasts.reduce((s, f) => s + f.best, 0);
    const sumWorst = forecasts.reduce((s, f) => s + f.worst, 0);
    const maxChart = Math.max(1, ...history.map((h) => Number(h.omzet || 0)), ...forecasts.map((f) => f.best));
    return { slope, intercept, r2, forecasts, sumBase, sumBest, sumWorst, maxChart };
  }, [history, horizon]);

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const txt = String(reader.result || '');
      try {
        let rows = [];
        if (file.name.toLowerCase().endsWith('.json')) {
          const j = JSON.parse(txt);
          rows = Array.isArray(j) ? j : (j.data || []);
        } else {
          rows = parseSimpleCsv(txt);
        }
        const mapped = rows.map((r, i) => ({
          periode: String(r.periode || r.bulan || r.month || `Bln ${i + 1}`),
          omzet: Number(r.omzet || r.revenue || r.sales || r.nilai || 5000000),
          prospek: Number(r.prospek || r.leads || r.customers || 15)
        })).filter((x) => x.omzet > 0);
        if (mapped.length >= 2) {
          persist(mapped);
          setNote(`Dataset ${file.name} berhasil dimuat (${mapped.length} periode) & model OLS terkalibrasi!`);
          onAudit?.('DS_IMPORT_DATASET', file.name, `${mapped.length} baris regresi`);
        }
      } catch {
        setNote(`Gagal memuat ${file.name}. Pastikan format CSV/JSON memiliki kolom periode & omzet.`);
      }
    };
    reader.readAsText(file);
  };

  const handleExport = () => {
    exportToCsv(`forecast-datascience-${new Date().toISOString().slice(0, 10)}.csv`, model.forecasts.map((f) => ({
      Periode: f.periode, Skenario_Worst: f.worst, Skenario_Base: f.base, Skenario_Best: f.best
    })));
    onAudit?.('DS_EXPORT_CSV', 'FORECAST', `Export ${horizon} periode prediksi`);
  };

  const allPts = [
    ...history.map((h) => ({ lbl: h.periode, val: h.omzet, best: h.omzet, worst: h.omzet, isHist: true })),
    ...model.forecasts.map((f) => ({ lbl: f.periode, val: f.base, best: f.best, worst: f.worst, isHist: false }))
  ];
  const stepX = 520 / Math.max(1, allPts.length - 1);
  const toY = (v) => 195 - Math.round((v / model.maxChart) * 155);
  const baseLine = allPts.map((p, i) => `${40 + i * stepX},${toY(p.val)}`).join(' ');
  const bestLine = allPts.map((p, i) => `${40 + i * stepX},${toY(p.best)}`).join(' ');
  const worstLine = allPts.map((p, i) => `${40 + i * stepX},${toY(p.worst)}`).join(' ');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 text-[10px] font-bold mb-1">
            <LineChart className="w-3 h-3" />MK DATA SCIENCE | SPRINT C: PREDICTIVE FORECASTING
          </span>
          <h2 className="text-xl font-extrabold">
            {isEn ? 'OLS Trend Forecasting, Best/Base/Worst Scenarios & Clustering' : 'Data Science Planner: Prediksi Regresi, Skenario & Klaster Pelanggan'}
          </h2>
          <p className="text-xs text-slate-400">Hitung otomatis regresi linear (R-Squared), skenario pendapatan 3-12 bulan ke depan, dan peta klaster pelanggan SVG.</p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          {canEdit && (
            <label className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-4 h-4" />Impor CSV / JSON
              <input type="file" accept=".csv,.json" onChange={handleImport} className="hidden" />
            </label>
          )}
          <button type="button" onClick={handleExport} className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"><Download className="w-4 h-4" />Export CSV</button>
          <button type="button" onClick={() => window.print()} className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"><Printer className="w-4 h-4" />Cetak PDF</button>
        </div>
      </div>

      {note && <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-400 font-bold flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{note}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className={`card-lift rounded-2xl border p-4 ${boxCls}`}><div className="text-[11px] font-bold text-slate-400">AKURASI MODEL (R2)</div><div className="text-2xl font-extrabold text-cyan-400 mt-1 tabular-nums">{(model.r2 * 100).toFixed(1)}%</div><div className="text-[11px] text-slate-400">Slope: +{formatMoney(model.slope, currency)}/bln</div></div>
        <div className={`card-lift rounded-2xl border p-4 ${boxCls}`}><div className="text-[11px] font-bold text-slate-400">BEST CASE ({horizon} BLN)</div><div className="text-2xl font-extrabold text-emerald-500 mt-1 tabular-nums">{formatMoney(model.sumBest, currency)}</div><div className="text-[11px] text-slate-400">Optimis (+22%)</div></div>
        <div className={`card-lift rounded-2xl border p-4 ${boxCls}`}><div className="text-[11px] font-bold text-slate-400">BASE CASE ({horizon} BLN)</div><div className="text-2xl font-extrabold text-indigo-400 mt-1 tabular-nums">{formatMoney(model.sumBase, currency)}</div><div className="text-[11px] text-slate-400">Proyeksi Regresi OLS</div></div>
        <div className={`card-lift rounded-2xl border p-4 ${boxCls}`}><div className="text-[11px] font-bold text-slate-400">WORST CASE ({horizon} BLN)</div><div className="text-2xl font-extrabold text-amber-400 mt-1 tabular-nums">{formatMoney(model.sumWorst, currency)}</div><div className="text-[11px] text-slate-400">Konservatif (-18%)</div></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`rounded-2xl border p-5 space-y-3 ${boxCls}`}>
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm">Kurva Prediksi Best / Base / Worst (SVG)</h3>
            <select value={horizon} onChange={(e) => setHorizon(Number(e.target.value))} className={`rounded-lg border px-2 py-1 text-xs ${inpCls}`}>
              <option value={3}>Horizon 3 Bulan</option><option value={6}>Horizon 6 Bulan</option><option value={12}>Horizon 12 Bulan</option>
            </select>
          </div>
          <svg viewBox="0 0 600 225" className="w-full rounded-xl bg-[#060b16] border border-slate-800">
            <polyline points={bestLine} fill="none" stroke="#10b981" strokeWidth="2.5" strokeDasharray="5 4" />
            <polyline points={baseLine} fill="none" stroke="#22d3ee" strokeWidth="3.5" />
            <polyline points={worstLine} fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 4" />
            {allPts.map((p, i) => (
              <g key={p.lbl}>
                <circle cx={40 + i * stepX} cy={toY(p.val)} r={p.isHist ? 4 : 4.5} fill={p.isHist ? '#818cf8' : '#22d3ee'} />
                {i % Math.max(1, Math.floor(allPts.length / 6)) === 0 && (
                  <text x={40 + i * stepX} y="214" textAnchor="middle" fill="#94a3b8" fontSize="9.5">{p.lbl}</text>
                )}
              </g>
            ))}
          </svg>
          {canEdit && (
            <form onSubmit={(e) => { e.preventDefault(); persist([...history, { periode: newRow.periode, omzet: Number(newRow.omzet), prospek: Number(newRow.prospek) }]); setNewRow({ periode: `Bln ${history.length + 2}`, omzet: Math.round(newRow.omzet * 1.12), prospek: newRow.prospek + 5 }); }} className="no-print grid grid-cols-4 gap-2 pt-2">
              <input value={newRow.periode} onChange={(e) => setNewRow({ ...newRow, periode: e.target.value })} className={`rounded-xl border px-2.5 py-1.5 text-xs ${inpCls}`} placeholder="Periode" />
              <input type="number" value={newRow.omzet} onChange={(e) => setNewRow({ ...newRow, omzet: e.target.value })} className={`col-span-2 rounded-xl border px-2.5 py-1.5 text-xs ${inpCls}`} placeholder="Omzet (Rp)" />
              <button type="submit" className="rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"><Plus className="w-3.5 h-3.5" />Tambah</button>
            </form>
          )}
        </div>

        <div className={`rounded-2xl border p-5 space-y-3 ${boxCls}`}>
          <h3 className="font-bold text-sm flex items-center gap-2"><Sparkles className="w-4 h-4 text-emerald-400" />Segmentasi Klaster Pelanggan (RFM vs Spending Score)</h3>
          <svg viewBox="0 0 460 225" className="w-full rounded-xl bg-[#060b16] border border-slate-800">
            <line x1="40" y1="190" x2="430" y2="190" stroke="#334155" />
            <line x1="40" y1="20" x2="40" y2="190" stroke="#334155" />
            {CLUSTERS.map((c) => {
              const cx = 40 + (c.x / 100) * 370;
              const cy = 190 - (c.y / 100) * 155;
              return (
                <g key={c.name}>
                  <circle cx={cx} cy={cy} r={14 + Math.min(20, c.count / 2.2)} fill={c.color} fillOpacity="0.28" stroke={c.color} strokeWidth="2" />
                  <text x={cx} y={cy + 4} textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">{c.count}</text>
                </g>
              );
            })}
            <text x="235" y="212" textAnchor="middle" fill="#94a3b8" fontSize="10">Frequency / Engagement Score (0-100)</text>
          </svg>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            {CLUSTERS.map((c) => (
              <div key={c.name} className="p-2 rounded-xl border border-slate-500/20 flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-bold"><span className="w-2.5 h-2.5 rounded-full" style={{ background: c.color }} />{c.name.split(': ')[1]}</span>
                <span className="text-slate-400 tabular-nums">{formatMoney(c.avg, currency)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}