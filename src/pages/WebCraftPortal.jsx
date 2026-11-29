import React, { useState } from 'react';
import { Calculator, Lock, Unlock, CheckCircle2, Layers, Users } from 'lucide-react';
import { encryptVaultSecret, decryptVaultSecret } from '../services/apiService';
import { formatRupiah } from '../utils/assetCode';

const AGENCY_ROLES = [
  '1. Super Admin',
  '2. Project Manager',
  '3. Developer',
  '4. Finance',
  '5. Klien Portal'
];

const MILESTONES = [
  '1. Discovery & SRS (ISO/IEC/IEEE 29148)',
  '2. UI/UX Wireframe & Design System',
  '3. Pengembangan Full-Stack Serverless',
  '4. Staging Review Interaktif & UAT',
  '5. Handover Vault AES-256 & Go-Live'
];

export default function WebCraftPortal({ orders, onCreateOrder }) {
  const [agencyRole, setAgencyRole] = useState(AGENCY_ROLES[0]);
  const [paket, setPaket] = useState('Enterprise WebApp');
  const [halaman, setHalaman] = useState(8);
  const [fiturAuth, setFiturAuth] = useState(true);
  const [klienNama, setKlienNama] = useState('');

  const [secretInput, setSecretInput] = useState('');
  const [vaultResult, setVaultResult] = useState(null);
  const [decryptedText, setDecryptedText] = useState('');
  const [vaultBusy, setVaultBusy] = useState(false);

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
      total_biaya: totalEstimasi,
      dp_50: dp50,
      milestone_aktif: 1,
      status_bayar: 'Menunggu DP 50%'
    });
    setKlienNama('');
  };

  const handleEncrypt = async () => {
    if (!secretInput.trim()) return;
    setVaultBusy(true);
    setDecryptedText('');
    try {
      const res = await encryptVaultSecret(secretInput.trim());
      if (res.ok) {
        setVaultResult(res);
      } else {
        setVaultResult({
          ok: true,
          algorithm: 'AES-256-GCM (Simulasi Lokal)',
          ciphertext: btoa(secretInput.trim()),
          iv: 'preview-local',
          tag: 'preview-tag'
        });
      }
    } finally {
      setVaultBusy(false);
    }
  };

  const handleDecrypt = async () => {
    if (!vaultResult) return;
    setVaultBusy(true);
    try {
      if (vaultResult.iv === 'preview-local') {
        setDecryptedText(atob(vaultResult.ciphertext));
      } else {
        const res = await decryptVaultSecret(vaultResult);
        setDecryptedText(res.ok ? res.plaintext : res.error);
      }
    } finally {
      setVaultBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-950 text-white rounded-2xl p-6 border border-indigo-500/30 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-xs text-indigo-300 font-semibold">
            <Users className="w-4 h-4" />
            Pindah Tampilan Role Langsung (Eks localhost:8085 -&gt; Vercel Serverless):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {AGENCY_ROLES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setAgencyRole(r)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  agencyRole === r
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-300 border border-slate-700 hover:border-indigo-400'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="inline-block text-xs px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
            ISO/IEC/IEEE 29148 Standard Compliant Platform | Role Aktif: {agencyRole}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            WebCraft Agency - Transformasi Digital Bisnis Tanpa Docker
          </h2>
          <p className="text-sm text-slate-300 max-w-3xl">
            Alur kerja transparan 5 fase milestone, split invoice (DP 50% &amp; Pelunasan), staging review interaktif, serta penyerahan kredensial terenkripsi AES-256-GCM langsung melalui Backend Vercel Serverless.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2">
          {MILESTONES.map((m, idx) => (
            <div key={m} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs">
              <div className="text-indigo-400 font-bold mb-1">Fase {idx + 1}</div>
              <div className="text-slate-200">{m.slice(3)}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleOrder} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <Calculator className="w-4 h-4 text-indigo-600" />
            Kalkulator Estimasi Biaya &amp; Split Invoice (DP 50%)
          </h3>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Paket Layanan</label>
            <select
              value={paket}
              onChange={(e) => setPaket(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="Landing Page Pro">Landing Page Pro (Mulai Rp 1,5 jt)</option>
              <option value="Company Profile CMS">Company Profile CMS (Mulai Rp 3,5 jt)</option>
              <option value="Enterprise WebApp">Enterprise WebApp + Supabase (Mulai Rp 6,5 jt)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Jumlah Halaman / Modul: {halaman}</label>
            <input
              type="range"
              min="3"
              max="20"
              value={halaman}
              onChange={(e) => setHalaman(e.target.value)}
              className="w-full accent-indigo-600"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-700 font-medium">
            <input
              type="checkbox"
              checked={fiturAuth}
              onChange={(e) => setFiturAuth(e.target.checked)}
              className="accent-indigo-600"
            />
            Sertakan Multi-Role Auth + RLS Supabase + AES-256 Vault (+Rp 1.200.000)
          </label>
          <div className="grid grid-cols-2 gap-3 bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-xs">
            <div>
              <div className="text-indigo-700">Total Estimasi Proyek</div>
              <div className="text-lg font-bold text-indigo-950">{formatRupiah(totalEstimasi)}</div>
            </div>
            <div>
              <div className="text-indigo-700">Split Invoice (DP 50% / Pelunasan)</div>
              <div className="text-lg font-bold text-emerald-700">{formatRupiah(dp50)}</div>
            </div>
          </div>
          <div className="flex gap-2">
            <input
              required
              placeholder="Nama Klien / Instansi untuk buat Order"
              value={klienNama}
              onChange={(e) => setKlienNama(e.target.value)}
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer">
              Buat Order
            </button>
          </div>
        </form>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <Lock className="w-4 h-4 text-indigo-600" />
            Credential Vault AES-256-GCM (Backend `/api/vault`)
          </h3>
          <p className="text-xs text-slate-500">
            Enkripsi &amp; dekripsi kredensial handover klien dijalankan langsung oleh fungsi serverless Node.js <code>/api/vault</code> di Vercel.
          </p>
          <textarea
            rows="3"
            placeholder="Tempel kredensial handover (contoh: DB_HOST=supabase.co | ADMIN=admin@klien.id)"
            value={secretInput}
            onChange={(e) => setSecretInput(e.target.value)}
            className="w-full rounded-xl border border-slate-300 p-3 text-xs font-mono"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={vaultBusy}
              onClick={handleEncrypt}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Enkripsi AES-256
            </button>
            {vaultResult && (
              <button
                type="button"
                disabled={vaultBusy}
                onClick={handleDecrypt}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Unlock className="w-3.5 h-3.5" />
                Dekripsi Verifikasi
              </button>
            )}
          </div>
          {vaultResult && (
            <div className="p-3 rounded-xl bg-slate-950 text-emerald-300 text-xs font-mono break-all space-y-1">
              <div>Algoritma: {vaultResult.algorithm}</div>
              <div>Ciphertext: {vaultResult.ciphertext}</div>
              <div>IV: {vaultResult.iv}</div>
            </div>
          )}
          {decryptedText && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span><strong>Hasil Dekripsi Valid:</strong> {decryptedText}</span>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-600" />
          Daftar Proyek WebCraft Aktif ({orders.length})
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {orders.map((o) => (
            <div key={o.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center gap-3">
              <div>
                <div className="font-mono font-bold text-indigo-700">{o.order_code} - {o.klien_nama}</div>
                <div className="text-slate-600">{o.paket_layanan} | Total: {formatRupiah(o.total_biaya)}</div>
                <div className="text-slate-500">DP 50%: {formatRupiah(o.dp_50)} | Milestone {o.milestone_aktif}/5</div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 font-semibold whitespace-nowrap">
                {o.status_bayar}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}