import React, { useState, useMemo } from 'react';
import { CalendarRange, Upload, Download, Printer, Plus, Trash2, TrendingUp, CheckCircle2 } from 'lucide-react';
import { formatMoney, loadPersisted } from '../utils/assetCode';
import { exportToCsv, parseSimpleCsv } from '../utils/csvExport';

const INIT_WBS = [
  { id: 'WBS-1', wbs: '1.1', name: 'Inisiasi, Charter & SRS (ISO 29148)', pic: 'Project Manager', startDay: 1, duration: 5, progress: 100, pv: 1500000, ac: 1450000, critical: true },
  { id: 'WBS-2', wbs: '1.2', name: 'Desain UI/UX & Arsitektur Database RLS', pic: 'System Analyst', startDay: 6, duration: 6, progress: 100, pv: 2000000, ac: 1950000, critical: true },
  { id: 'WBS-3', wbs: '2.1', name: 'Pengembangan Frontend React & Modul Utama', pic: 'Lead Developer', startDay: 12, duration: 10, progress: 85, pv: 3500000, ac: 3200000, critical: true },
  { id: 'WBS-4', wbs: '2.2', name: 'Integrasi Vercel Serverless API & AES-256', pic: 'Backend Engineer', startDay: 15, duration: 7, progress: 70, pv: 2200000, ac: 2100000, critical: false },
  { id: 'WBS-5', wbs: '3.1', name: 'Pengujian QA, Load Test & Audit Keamanan', pic: 'QA DevSecOps', startDay: 22, duration: 5, progress: 40, pv: 1300000, ac: 600000, critical: true },
  { id: 'WBS-6', wbs: '3.2', name: 'Deploy Produksi .my.id, SEO & Handover BAST', pic: 'Super Admin', startDay: 27, duration: 4, progress: 20, pv: 1000000, ac: 250000, critical: true }
];

export default function PmoPlanning({ activeRole, dark, lang, currency, onAudit }) {
  const isEn = lang === 'EN';
  const canEdit = activeRole !== 'klien_portal';
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  const [tasks, setTasks] = useState(() => loadPersisted('ghani_pmo_wbs_v1', INIT_WBS));
  const [form, setForm] = useState({
    wbs: '4.1', name: '', pic: 'Developer', startDay: 25, duration: 5, progress: 0, pv: 1200000, ac: 0, critical: false
  });
  const [importNote, setImportNote] = useState('');

  const persistTasks = (next) => {
    setTasks(next);
    try { localStorage.setItem('ghani_pmo_wbs_v1', JSON.stringify(next)); } catch {}
  };

  // Earned Value Management (EVM) Calculations
  const evm = useMemo(() => {
    const bac = tasks.reduce((s, t) => s + Number(t.pv || 0), 0);
    const ac = tasks.reduce((s, t) => s + Number(t.ac || 0), 0);
    const ev = tasks.reduce((s, t) => s + (Number(t.pv || 0) * Number(t.progress || 0)) / 100, 0);
    const pvToDate = Math.max(1, bac * 0.72);
    const cpi = ac > 0 ? ev / ac : 1;
    const spi = pvToDate > 0 ? ev / pvToDate : 1;
    const eac = cpi > 0 ? bac / cpi : bac;
    const avgProgress = tasks.length ? Math.round(tasks.reduce((s, t) => s + Number(t.progress || 0), 0) / tasks.length) : 0;
    const maxDay = Math.max(30, ...tasks.map((t) => Number(t.startDay || 1) + Number(t.duration || 1)));
    return { bac, ac, ev, cpi, spi, eac, avgProgress, maxDay };
  }, [tasks]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const item = {
      id: `WBS-${Date.now()}`,
      wbs: form.wbs.trim() || `${tasks.length + 1}.0`,
      name: form.name.trim(),
      pic: form.pic.trim() || 'Tim Proyek',
      startDay: Math.max(1, Number(form.startDay || 1)),
      duration: Math.max(1, Number(form.duration || 1)),
      progress: Math.min(100, Math.max(0, Number(form.progress || 0))),
      pv: Math.max(0, Number(form.pv || 0)),
      ac: Math.max(0, Number(form.ac || 0)),
      critical: Boolean(form.critical)
    };
    persistTasks([...tasks, item]);
    if (onAudit) onAudit('PMO_ADD_WBS', item.wbs, item.name);
    setForm({ ...form, name: '' });
  };

  const handleProgressBump = (id) => {
    if (!canEdit) return;
    const next = tasks.map((t) => {
      if (t.id !== id) return t;
      const p = t.progress >= 100 ? 0 : Math.min(100, t.progress + 20);
      return { ...t, progress: p };
    });
    persistTasks(next);
    if (onAudit) onAudit('PMO_PROGRESS', id, 'Update progres Gantt WBS');
  };

  const handleDelete = (id) => {
    if (!canEdit) return;
    persistTasks(tasks.filter((t) => t.id !== id));
    if (onAudit) onAudit('PMO_DELETE_WBS', id, 'Hapus baris WBS');
  };

  // Impor nyata: CSV (Jadwal_Gantt_Ghani.csv / Anggaran_Ghani.csv), JSON (gantt-data.json), & XML MS Project
  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lower = file.name.toLowerCase();
      let imported = [];

      try {
        if (lower.endsWith('.json')) {
          const parsed = JSON.parse(text);
          const arr = Array.isArray(parsed) ? parsed : (parsed.tasks || parsed.data || []);
          imported = arr.map((r, i) => ({
            id: `IMP-${Date.now()}-${i}`,
            wbs: String(r.wbs || r.id || `${i + 1}.0`),
            name: String(r.name || r.task || r.nama || r.kegiatan || `Task ${i + 1}`),
            pic: String(r.pic || r.assignee || r.resource || 'Tim Proyek'),
            startDay: Math.max(1, Number(r.startDay || r.start_day || i * 3 + 1)),
            duration: Math.max(1, Number(r.duration || r.durasi || 4)),
            progress: Math.min(100, Math.max(0, Number(r.progress || r.persen || 50))),
            pv: Number(r.pv || r.budget || r.anggaran || 1500000),
            ac: Number(r.ac || r.actual || r.realisasi || 1000000),
            critical: Boolean(r.critical)
          }));
        } else if (lower.endsWith('.xml')) {
          const doc = new DOMParser().parseFromString(text, 'application/xml');
          const nodes = Array.from(doc.getElementsByTagName('Task'));
          imported = nodes.filter((n) => n.getElementsByTagName('Name')[0]?.textContent).slice(0, 25).map((n, i) => {
            const nm = n.getElementsByTagName('Name')[0]?.textContent || `MS Project Task ${i + 1}`;
            const pct = Number(n.getElementsByTagName('PercentComplete')[0]?.textContent || 0);
            const cost = Number(n.getElementsByTagName('Cost')[0]?.textContent || 1500000);
            const wbs = n.getElementsByTagName('WBS')[0]?.textContent || `${i + 1}`;
            return {
              id: `XML-${Date.now()}-${i}`,
              wbs, name: nm, pic: 'MS Project Import',
              startDay: i * 2 + 1, duration: 5, progress: Math.min(100, pct),
              pv: cost > 0 ? cost : 1500000, ac: Math.round((cost > 0 ? cost : 1500000) * (pct / 100)),
              critical: i % 2 === 0
            };
          });
        } else {
          const rows = parseSimpleCsv(text);
          imported = rows.map((r, i) => ({
            id: `CSV-${Date.now()}-${i}`,
            wbs: r.wbs || r.kode || `${i + 1}.0`,
            name: r.name || r.nama || r.kegiatan || r.task || r.uraian || `Item CSV ${i + 1}`,
            pic: r.pic || r.penanggung_jawab || r.tim || 'Tim Proyek',
            startDay: Math.max(1, Number(r.startday || r.mulai || i * 3 + 1)),
            duration: Math.max(1, Number(r.duration || r.durasi || 4)),
            progress: Math.min(100, Math.max(0, Number(r.progress || r.persen || 50))),
            pv: Number(r.pv || r.anggaran || r.biaya || r.budget || 1500000),
            ac: Number(r.ac || r.realisasi || r.actual || 900000),
            critical: String(r.critical || '').toLowerCase() === 'true'
          }));
        }
      } catch {
        setImportNote(`Gagal membaca format ${file.name}. Pastikan format CSV/JSON/XML valid.`);
        return;
      }

      if (imported.length > 0) {
        persistTasks(imported);
        setImportNote(`Berhasil impor ${imported.length} item WBS dari ${file.name}!`);
        if (onAudit) onAudit('PMO_IMPORT', file.name, `${imported.length} baris WBS diimpor`);
      } else {
        setImportNote(`Tidak ada baris tugas yang ditemukan di ${file.name}.`);
      }
    };
    reader.readAsText(file);
  };

  const handleExportCsv = () => {
    exportToCsv(`pmo-gantt-evm-${new Date().toISOString().slice(0, 10)}.csv`, tasks.map((t) => ({
      WBS: t.wbs,
      Kegiatan: t.name,
      PIC: t.pic,
      Hari_Mulai: t.startDay,
      Durasi_Hari: t.duration,
      Progress_Persen: t.progress,
      Anggaran_PV: t.pv,
      Realisasi_AC: t.ac,
      Jalur_Kritis: t.critical ? 'Ya' : 'Tidak'
    })));
  };

  const svgHeight = Math.max(220, tasks.length * 40 + 54);
  const chartLeft = 225;
  const chartWidth = 650;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 text-[10px] font-bold mb-1">
            <CalendarRange className="w-3 h-3" />SPRINT A: PMO PLANNING &amp; EVM COST CONTROL
          </span>
          <h2 className="text-xl font-extrabold">
            {isEn ? 'Interactive Gantt Chart, WBS & Earned Value (EVM)' : 'Perencanaan Proyek PMO: Gantt Chart SVG, WBS & Kontrol Biaya EVM'}
          </h2>
          <p className="text-xs text-slate-400">
            Mendukung impor langsung <span className="font-mono">gantt-data.json</span>, <span className="font-mono">Jadwal_Gantt_Ghani.csv</span>, <span className="font-mono">Anggaran_Ghani.csv</span>, dan XML MS Project.
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          {canEdit && (
            <label className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition">
              <Upload className="w-4 h-4" />Impor CSV / JSON / XML
              <input type="file" accept=".csv,.json,.xml" onChange={handleFileImport} className="hidden" />
            </label>
          )}
          <button type="button" onClick={handleExportCsv} className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Download className="w-4 h-4" />Export CSV
          </button>
          <button type="button" onClick={() => window.print()} className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Printer className="w-4 h-4" />Cetak PDF
          </button>
        </div>
      </div>

      {importNote && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-400 font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />{importNote}
        </div>
      )}

      {/* 4 KARTU KPI EARNED VALUE MANAGEMENT (EVM) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className={`card-lift rounded-2xl border p-4 ${boxCls}`}>
          <div className="text-[11px] font-bold text-slate-400 uppercase">Total Anggaran (BAC)</div>
          <div className="text-xl font-extrabold text-indigo-400 mt-1 tabular-nums">{formatMoney(evm.bac, currency)}</div>
          <div className="text-[11px] text-slate-400 mt-1">Realisasi (AC): {formatMoney(evm.ac, currency)}</div>
        </div>
        <div className={`card-lift rounded-2xl border p-4 ${boxCls}`}>
          <div className="text-[11px] font-bold text-slate-400 uppercase">Earned Value (EV)</div>
          <div className="text-xl font-extrabold text-emerald-500 mt-1 tabular-nums">{formatMoney(evm.ev, currency)}</div>
          <div className="text-[11px] text-slate-400 mt-1">Progres Rata-Rata: {evm.avgProgress}%</div>
        </div>
        <div className={`card-lift rounded-2xl border p-4 ${boxCls}`}>
          <div className="text-[11px] font-bold text-slate-400 uppercase">Cost Index (CPI)</div>
          <div className={`text-xl font-extrabold mt-1 tabular-nums ${evm.cpi >= 1 ? 'text-emerald-500' : 'text-rose-500'}`}>
            {evm.cpi.toFixed(2)} {evm.cpi >= 1 ? '(Hemat / On Budget)' : '(Over Budget)'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Estimasi Akhir (EAC): {formatMoney(evm.eac, currency)}</div>
        </div>
        <div className={`card-lift rounded-2xl border p-4 ${boxCls}`}>
          <div className="text-[11px] font-bold text-slate-400 uppercase">Schedule Index (SPI)</div>
          <div className={`text-xl font-extrabold mt-1 tabular-nums ${evm.spi >= 0.95 ? 'text-cyan-400' : 'text-amber-400'}`}>
            {evm.spi.toFixed(2)} {evm.spi >= 0.95 ? '(On Schedule)' : '(Perlu Akselerasi)'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Total Durasi: {evm.maxDay} Hari Kerja</div>
        </div>
      </div>

      {/* GRAFIK GANTT CHART SVG MURNI (INTERAKTIF KLIK +20% PROGRES) */}
      <div className={`rounded-3xl border p-5 shadow-sm space-y-3 ${boxCls}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-extrabold text-sm flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            Interactive SVG Gantt Chart (Klik Batang Tugas untuk +20% Progres)
          </h3>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" />Critical Path</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block" />Standard Task</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block" />Progress Selesai</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <svg viewBox={`0 0 900 ${svgHeight}`} className="w-full min-w-[700px] rounded-2xl bg-[#060b16] border border-slate-800">
            {[0, 0.25, 0.5, 0.75, 1].map((f) => {
              const x = chartLeft + f * chartWidth;
              const d = Math.max(1, Math.round(f * evm.maxDay));
              return (
                <g key={f}>
                  <line x1={x} y1="30" x2={x} y2={svgHeight - 12} stroke="#1e293b" strokeDasharray="4 4" />
                  <text x={x} y="20" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="Segoe UI">H-{d}</text>
                </g>
              );
            })}
            {tasks.map((t, idx) => {
              const y = 42 + idx * 40;
              const x = chartLeft + ((t.startDay - 1) / evm.maxDay) * chartWidth;
              const w = Math.max(26, (t.duration / evm.maxDay) * chartWidth);
              const pw = (w * t.progress) / 100;
              const baseCol = t.critical ? '#be123c' : '#4338ca';
              return (
                <g key={t.id} onClick={() => handleProgressBump(t.id)} style={{ cursor: canEdit ? 'pointer' : 'default' }}>
                  <text x="14" y={y + 17} fill="#e2e8f0" fontSize="11" fontWeight="700" fontFamily="Segoe UI">
                    {t.wbs} {t.name.length > 26 ? t.name.slice(0, 26) + '...' : t.name}
                  </text>
                  <rect x={x} y={y + 2} width={w} height="22" rx="6" fill={baseCol} fillOpacity="0.65" />
                  <rect x={x} y={y + 2} width={pw} height="22" rx="6" fill="#10b981" />
                  <text x={x + w + 8} y={y + 17} fill="#67e8f9" fontSize="10.5" fontWeight="700" fontFamily="Consolas">
                    {t.progress}%
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* FORM TAMBAH WBS & TABEL ANGGARAN */}
      {canEdit && (
        <form onSubmit={handleAdd} className={`no-print rounded-2xl border p-4 grid grid-cols-1 md:grid-cols-7 gap-2.5 ${boxCls}`}>
          <input placeholder="WBS (4.1)" value={form.wbs} onChange={(e) => setForm({ ...form, wbs: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
          <input required placeholder="Nama Kegiatan Proyek *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`md:col-span-2 rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
          <input type="number" min="1" placeholder="Mulai H-" value={form.startDay} onChange={(e) => setForm({ ...form, startDay: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
          <input type="number" min="1" placeholder="Durasi" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
          <input type="number" min="0" placeholder="Anggaran PV" value={form.pv} onChange={(e) => setForm({ ...form, pv: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
          <button type="submit" className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer py-2">
            <Plus className="w-4 h-4" />Tambah WBS
          </button>
        </form>
      )}

      <div className={`rounded-2xl border p-4 overflow-x-auto ${boxCls}`}>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-500/20 text-slate-400">
              <th className="p-2.5">WBS</th>
              <th className="p-2.5">Kegiatan &amp; PIC</th>
              <th className="p-2.5">Jadwal</th>
              <th className="p-2.5">Progres</th>
              <th className="p-2.5">Anggaran (PV)</th>
              <th className="p-2.5">Realisasi (AC)</th>
              <th className="p-2.5 text-right no-print">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-500/15">
            {tasks.map((t) => (
              <tr key={t.id}>
                <td className="p-2.5 font-mono font-bold text-cyan-400">{t.wbs}</td>
                <td className="p-2.5">
                  <div className="font-bold">{t.name}</div>
                  <div className="text-slate-400">{t.pic} {t.critical ? '| CRITICAL PATH' : ''}</div>
                </td>
                <td className="p-2.5 font-mono">H-{t.startDay} ({t.duration} hr)</td>
                <td className="p-2.5 font-bold text-emerald-500">{t.progress}%</td>
                <td className="p-2.5 tabular-nums">{formatMoney(t.pv, currency)}</td>
                <td className="p-2.5 tabular-nums">{formatMoney(t.ac, currency)}</td>
                <td className="p-2.5 text-right no-print whitespace-nowrap space-x-1">
                  {canEdit && (
                    <>
                      <button type="button" onClick={() => handleProgressBump(t.id)} className="px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-500 font-bold cursor-pointer">+20%</button>
                      <button type="button" onClick={() => handleDelete(t.id)} className="px-2 py-1 rounded-lg bg-rose-500/15 text-rose-500 font-bold cursor-pointer"><Trash2 className="w-3.5 h-3.5 inline" /></button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}