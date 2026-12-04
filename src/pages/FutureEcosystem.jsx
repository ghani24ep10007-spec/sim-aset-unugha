import React, { useState } from 'react';
import { Globe, BookOpen, FileText, Copy, Send, Activity, Sparkles } from 'lucide-react';
import { formatMoney, WA_PHONE_DISPLAY, openWhatsAppUrl } from '../utils/assetCode';

const LIVE_SITES = [
  { name: 'Super WebApp Agency & SIM-ASET', url: 'https://ghani-jasa-secsion.vercel.app/', tag: 'Vercel Core' },
  { name: 'Buku Animasi 3D MK PMS', url: 'https://buku-pms.pages.dev/', tag: 'E-Book 3D' },
  { name: 'Kasir UMKM Enterprise POS', url: 'https://kasir.syifanur.my.id/', tag: 'POS PWA' },
  { name: 'Invoice Pro 3D Generator', url: 'https://invoice.syifanur.my.id/', tag: 'FinTech' },
  { name: 'Dev-Tools QA & NDA Lab', url: 'https://tools.ghanisyifa.my.id/', tag: 'DevSecOps' },
  { name: 'Wi-Fi Guard 4-User Pro', url: 'https://wifi.ghanisyifa.my.id/', tag: 'Network' },
  { name: 'Portofolio Rizqi Ghani', url: 'https://rizqighaniadinata.my.id/', tag: 'Academic' },
  { name: 'Untuk Syifa Nur Aeni', url: 'https://selamanya.syifanur.my.id/', tag: 'Special' }
];

export default function FutureEcosystem({ dark, currency }) {
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  const [client, setClient] = useState('Klinik & Apotek Nusantara');
  const [systemType, setSystemType] = useState('Sistem Informasi & POS Cloud 24/7');
  const [budget, setBudget] = useState(7500000);
  const [copied, setCopied] = useState(false);

  const proposalText = [
    `PROPOSAL PENAWARAN RESMI - GHANI JASA SECSION`,
    `Kepada Yth: ${client}`,
    `Solusi Sistem: ${systemType}`,
    ``,
    `1. ARSITEKTUR MASA DEPAN (100% CLOUD SERVERLESS):`,
    `- Online 24/7 di Global Edge CDN tanpa biaya sewa VPS bulanan (Rp 0/bln).`,
    `- Keamanan database Supabase PostgreSQL Strict RLS, Audit Trail, & Vault AES-256.`,
    `- Dilengkapi AI Support 24/7, Export CSV Excel, & Cetak Laporan PDF otomatis.`,
    ``,
    `2. INVESTASI & TERMIN PEMBAYARAN:`,
    `- Total Nilai Proyek: ${formatMoney(budget, currency)}`,
    `- Termin 1 (DP 50% Kickoff): ${formatMoney(budget * 0.5, currency)}`,
    `- Termin 2 (Pelunasan 50% Handover BAST): ${formatMoney(budget * 0.5, currency)}`,
    ``,
    `Live Demo Portfolio: https://ghani-jasa-secsion.vercel.app/`,
    `Kontak Resmi WhatsApp: ${WA_PHONE_DISPLAY}`
  ].join('\n');

  const handleCopy = () => {
    navigator.clipboard.writeText(proposalText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 text-[10px] font-bold mb-1">
            <Sparkles className="w-3 h-3" />FUTURE-READY ECOSYSTEM &amp; AUTO-PROPOSAL ENGINE
          </span>
          <h2 className="text-xl font-extrabold">Pusat Ekosistem 8 WebApp Live &amp; Generator Proposal Klien</h2>
        </div>
        <a href="https://buku-pms.pages.dev/" target="_blank" rel="noreferrer" className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1.5">
          <BookOpen className="w-4 h-4" />Buka Buku Animasi 3D PMS
        </a>
      </div>

      {/* GRID SELURUH 8 WEBAPP PRODUKSI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {LIVE_SITES.map((s) => (
          <a key={s.name} href={s.url} target="_blank" rel="noreferrer" className={`card-lift rounded-2xl border p-4 flex flex-col justify-between gap-2 transition ${boxCls}`}>
            <div>
              <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-400 text-[10px] font-bold">{s.tag}</span>
              <div className="font-extrabold text-xs mt-2 leading-snug">{s.name}</div>
            </div>
            <div className="text-[11px] font-mono text-emerald-500 flex items-center gap-1 pt-2 border-t border-slate-500/15">
              <Activity className="w-3 h-3" />{s.url.replace('https://', '').replace('/', '')}
            </div>
          </a>
        ))}
      </div>

      {/* GENERATOR PROPOSAL PENAWARAN OTOMATIS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`rounded-2xl border p-5 space-y-3 text-xs ${boxCls}`}>
          <h3 className="font-extrabold text-sm flex items-center gap-2 text-cyan-400"><FileText className="w-4 h-4" />Generator Proposal Bisnis Instan</h3>
          <div><label className="block text-slate-400 font-bold mb-1">Nama Calon Klien / Perusahaan</label><input value={client} onChange={(e) => setClient(e.target.value)} className={`w-full rounded-xl border px-3 py-2 ${inpCls}`} /></div>
          <div><label className="block text-slate-400 font-bold mb-1">Jenis Sistem yang Ditawarkan</label><input value={systemType} onChange={(e) => setSystemType(e.target.value)} className={`w-full rounded-xl border px-3 py-2 ${inpCls}`} /></div>
          <div><label className="block text-slate-400 font-bold mb-1">Nilai Investasi Proyek (Rp)</label><input type="number" value={budget} onChange={(e) => setBudget(Number(e.target.value || 0))} className={`w-full rounded-xl border px-3 py-2 ${inpCls}`} /></div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={handleCopy} className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold flex items-center gap-1.5 cursor-pointer"><Copy className="w-3.5 h-3.5" />{copied ? 'Tersalin!' : 'Salin Proposal'}</button>
            <button type="button" onClick={() => openWhatsAppUrl(proposalText)} className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-1.5 cursor-pointer"><Send className="w-3.5 h-3.5" />Kirim via WA</button>
          </div>
        </div>
        <div className={`rounded-2xl border p-5 ${boxCls}`}>
          <div className="text-xs font-bold text-slate-400 mb-2 flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-emerald-500" />Pratinjau Dokumen Penawaran</div>
          <pre className="p-3.5 rounded-xl bg-slate-950 text-emerald-300 text-[11px] font-mono whitespace-pre-wrap leading-relaxed">{proposalText}</pre>
        </div>
      </div>
    </div>
  );
}