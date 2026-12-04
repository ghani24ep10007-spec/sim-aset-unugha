import React, { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';

const ACTIONS = [
  { id: 'hub', label: 'Executive Hub & Statistik Canva', tag: 'Beranda' },
  { id: 'pmo', label: 'A. MK Project Mgmt: Gantt Chart SVG, WBS, EVM & XML Import', tag: 'Sem 5' },
  { id: 'techno', label: 'B. MK Technopreneur: BMC 9-Blok, SWOT & Feasibility ROI', tag: 'Sem 5' },
  { id: 'datascience', label: 'C. MK Data Science: OLS Forecasting & Klaster SVG', tag: 'Sem 5' },
  { id: 'cybersec', label: 'D. MK Cyber Security: OWASP Threat Model & RTO/RPO', tag: 'Sem 5' },
  { id: 'crm', label: 'E. MK CRM: Funnel Capacity, CLV & WA Follow-Up', tag: 'Sem 5' },
  { id: 'ethics', label: 'F. MK Etika Profesi: RACI Matrix, Charter & UU PDP', tag: 'Sem 5' },
  { id: 'simaset', label: 'MK Web Programming: SIM-ASET UNUGHA (QR, CSV, RLS)', tag: 'UNUGHA' },
  { id: 'produk', label: 'Galeri Visual Hasil Produk & Live Demo', tag: 'Agency' },
  { id: 'katalog', label: 'Katalog Paket Bergambar & Split DP 50%', tag: 'Agency' },
  { id: 'portal', label: 'Portal Klien: 5-Milestone, E-Sign BAST & Chat', tag: 'Agency' },
  { id: 'kanban', label: 'Agile Sprint Kanban Board', tag: 'Agency' },
  { id: 'vault', label: 'AES-256 Vault & SLA Helpdesk', tag: 'Security' },
  { id: 'api', label: 'OpenAPI Explorer & Audit Trail', tag: 'Dev API' }
];

export default function CommandPalette({ open, setOpen, onSelectTab }) {
  const [q, setQ] = useState('');
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((v) => !v); }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);
  if (!open) return null;
  const term = q.trim().toLowerCase();
  const matched = ACTIONS.filter((a) => !term || a.label.toLowerCase().includes(term) || a.tag.toLowerCase().includes(term));

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-start justify-center pt-20 p-4">
      <div className="bg-white text-slate-900 rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-fade-up">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-200">
          <Search className="w-4 h-4 text-slate-400" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari modul Semester 5 atau fitur Agency (ESC tutup)..." className="flex-1 text-sm focus:outline-none" />
          <button type="button" onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4 text-slate-500" /></button>
        </div>
        <div className="p-2 max-h-80 overflow-y-auto space-y-1 text-xs">
          {matched.map((a) => (
            <button key={a.id} type="button" onClick={() => { onSelectTab(a.id); setOpen(false); setQ(''); }} className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-indigo-50 text-left cursor-pointer">
              <span className="font-semibold text-slate-800">{a.label}</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-bold">{a.tag}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}