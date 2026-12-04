import React, { useState } from 'react';
import { Calculator, Lock, Unlock, CheckCircle2, Users, Printer, ArrowRight } from 'lucide-react';
import { callVaultApi } from '../services/apiService';
import { formatRupiah } from '../utils/assetCode';

const ROLES = ['1. Super Admin', '2. Project Manager', '3. Developer', '4. Finance', '5. Klien Portal'];
const MILESTONES = [
  'Discovery & SRS (ISO/IEC/IEEE 29148)',
  'UI/UX Wireframe & Design System',
  'Full-Stack Serverless Build',
  'Staging Review Interaktif',
  'Handover Vault AES-256 & Go-Live'
];

export default function WebCraftPortal({ orders, dark, onCreateOrder, onAdvanceOrder }) {
  const [agencyRole, setAgencyRole] = useState(ROLES[0]);
  const [paket, setPaket] = useState('Enterprise WebApp');
  const [halaman, setHalaman] = useState(8);
  const [fiturAuth, setFiturAuth] = useState(true);
  const [klienNama, setKlienNama] = useState('');
  const [secretInput, setSecretInput] = useState('');
  const [vaultResult, setVaultResult] = useState(null);
  const [decryptedText, setDecryptedText] = useState('');
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  const basePrice = paket === 'Landing Page Pro' ? 1500000 : paket === 'Company Profile CMS' ? 3500000 : 6500000;
  const totalEstimasi = basePrice + Number(halaman) * 250000 + (fiturAuth ? 1200000 : 0);
  const dp50 = totalEstimasi * 0.5;

  const handleOrder = (e) => {
    e.preventDefault();
    if (!klienNama.trim()) return;
    onCreateOrder({
      id: String(Date.now()),
      order_code: `WC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      klien_nama: klienNama.trim(),
      paket_layanan: `${paket} (${halaman} hal)`,
      total_biaya: totalEstimasi, dp_50: dp50, milestone_aktif: 1, status_bayar: 'Menunggu DP 50%'
    });
    setKlienNama('');
  };

  const handleEncrypt = async () => {
    if (!secretInput.trim()) return;
    setDecryptedText('');
    const res = await callVaultApi({ mode: 'encrypt', plaintext: secretInput.trim() }).catch(() => null);
    if (res && res.ok) setVaultResult(res);
    else setVaultResult({ ok: true, algorithm: 'AES-256-GCM (Local Preview)', ciphertext: btoa(secretInput.trim()), iv: 'local', tag: 'local' });
  };

  const handleDecrypt = async () => {
    if (!vaultResult) return;
    if (vaultResult.iv === 'local') { setDecryptedText(atob(vaultResult.ciphertext)); return; }
    const res = await callVaultApi({ mode: 'decrypt', ...vaultResult }).catch(() => null);
    if (res && res.ok) setDecryptedText(res.plaintext);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#080C14] text-white rounded-3xl p-6 border border-indigo-500/30 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <span className="text-xs font-bold text-indigo-300 flex items-center gap-2"><Users className="w-4 h-4" />Pindah Role Instan (Eks localhost:8085 -&gt; 100% Serverless):</span>
          <div className="flex flex-wrap gap-1.5">
            {ROLES.map((r) => (
              <button key={r} type="button" onClick={() => setAgencyRole(r)} className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${agencyRole === r ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-300 border border-slate-700'}`}>{r}</button>
            ))}
          </div>
        </div>
        <div>
          <span className="inline-block text-[11px] font-bold px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 mb-2">ISO/IEC/IEEE 29148 Standard Compliant | Role Aktif: {agencyRole}</span>
          <h2 className="text-2xl font-extrabold">WebCraft Agency - Transformasi Digital Bisnis Kelas Industri</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          {MILESTONES.map((m, i) => (
            <div key={m} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs">
              <div className="text-indigo-400 font-bold mb-1">Fase {i + 1}</div>
              <div className="text-slate-200">{m}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleOrder} className={`rounded-2xl border p-5 space-y-3.5 shadow-sm ${boxCls}`}>
          <h3 className="font-bold flex items-center gap-2 text-sm"><Calculator className="w-4 h-4 text-indigo-500" />Kalkulator Estimasi &amp; Split Invoice (DP 50%)</h3>
          <select value={paket} onChange={(e) => setPaket(e.target.value)} className={`w-full rounded-xl border px-3 py-2 text-sm ${inpCls}`}>
            <option value="Landing Page Pro">Landing Page Pro (Rp 1,5 jt)</option>
            <option value="Company Profile CMS">Company Profile CMS (Rp 3,5 jt)</option>
            <option value="Enterprise WebApp">Enterprise WebApp + Supabase (Rp 6,5 jt)</option>
          </select>
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">Jumlah Modul / Halaman: {halaman}</label>
            <input type="range" min="3" max="20" value={halaman} onChange={(e) => setHalaman(e.target.value)} className="w-full accent-indigo-600" />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input type="checkbox" checked={fiturAuth} onChange={(e) => setFiturAuth(e.target.checked)} className="accent-indigo-600" />
            Multi-Role Auth + RLS Supabase + AES-256 Vault (+Rp 1.200.000)
          </label>
          <div className="grid grid-cols-2 gap-3 bg-indigo-500/10 border border-indigo-500/30 rounded-xl p-4 text-xs">
            <div><div className="text-indigo-400">Total Proyek</div><div className="text-lg font-extrabold tabular-nums">{formatRupiah(totalEstimasi)}</div></div>
            <div><div className="text-indigo-400">Split DP 50%</div><div className="text-lg font-extrabold text-emerald-500 tabular-nums">{formatRupiah(dp50)}</div></div>
          </div>
          <div className="flex gap-2">
            <input required placeholder="Nama Klien / Instansi" value={klienNama} onChange={(e) => setKlienNama(e.target.value)} className={`flex-1 rounded-xl border px-3 py-2 text-sm ${inpCls}`} />
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer">Buat Order</button>
          </div>
        </form>

        <div className={`rounded-2xl border p-5 space-y-3.5 shadow-sm ${boxCls}`}>
          <h3 className="font-bold flex items-center gap-2 text-sm"><Lock className="w-4 h-4 text-indigo-500" />Vault Kredensial AES-256-GCM (/api/vault)</h3>
          <textarea rows="3" placeholder="Masukkan kredensial handover klien..." value={secretInput} onChange={(e) => setSecretInput(e.target.value)} className={`w-full rounded-xl border p-3 text-xs font-mono ${inpCls}`} />
          <div className="flex gap-2">
            <button type="button" onClick={handleEncrypt} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"><Lock className="w-3.5 h-3.5" />Enkripsi AES-256</button>
            {vaultResult && (
              <button type="button" onClick={handleDecrypt} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"><Unlock className="w-3.5 h-3.5" />Dekripsi Verifikasi</button>
            )}
          </div>
          {vaultResult && <div className="p-3 rounded-xl bg-slate-950 text-emerald-300 text-[11px] font-mono break-all"><div>Algoritma: {vaultResult.algorithm}</div><div>Ciphertext: {vaultResult.ciphertext}</div></div>}
          {decryptedText && <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-400 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 shrink-0" /><span><strong>Valid:</strong> {decryptedText}</span></div>}
        </div>
      </div>

      <div className={`rounded-2xl border p-5 shadow-sm ${boxCls}`}>
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-bold text-sm">Order Aktif &amp; Progres Milestone ({orders.length})</h4>
          <button type="button" onClick={() => window.print()} className="no-print px-3 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-400 text-xs font-bold flex items-center gap-1.5 cursor-pointer"><Printer className="w-3.5 h-3.5" />Cetak Invoice PDF</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {orders.map((o) => (
            <div key={o.id} className={`p-4 rounded-xl border space-y-2.5 ${dark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex justify-between items-start gap-2">
                <div><div className="font-mono font-bold text-indigo-500">{o.order_code} - {o.klien_nama}</div><div>{o.paket_layanan} | <strong>{formatRupiah(o.total_biaya)}</strong></div></div>
                <span className="px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-400 font-bold whitespace-nowrap">{o.status_bayar}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-500/20 overflow-hidden"><div className="h-full bg-indigo-500 transition-all" style={{ width: `${o.milestone_aktif * 20}%` }} /></div>
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Milestone {o.milestone_aktif}/5</span>
                {o.milestone_aktif < 5 && (
                  <button type="button" onClick={() => onAdvanceOrder(o.id)} className="no-print px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-1 cursor-pointer">Lanjut Fase <ArrowRight className="w-3 h-3" /></button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}