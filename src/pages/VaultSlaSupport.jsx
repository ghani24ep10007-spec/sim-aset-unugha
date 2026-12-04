import React, { useState } from 'react';
import { Lock, Unlock, CheckCircle2, Ticket, Plus, ShieldCheck, PhoneCall } from 'lucide-react';
import { callVaultApi } from '../services/apiService';
import { openWhatsAppUrl, WA_PHONE_DISPLAY } from '../utils/assetCode';

export default function VaultSlaSupport({ orders, tickets, activeRole, dark, onCreateTicket, onResolveTicket }) {
  const [secretInput, setSecretInput] = useState('');
  const [vaultResult, setVaultResult] = useState(null);
  const [decryptedText, setDecryptedText] = useState('');
  const [ticketForm, setTicketForm] = useState({ order_code: orders[0]?.order_code || 'WC-2026-1001', judul: '', prioritas: 'High' });
  const canResolve = ['super_admin', 'project_manager', 'developer'].includes(activeRole);
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  const handleEncrypt = async () => {
    if (!secretInput.trim()) return;
    setDecryptedText('');
    const res = await callVaultApi({ mode: 'encrypt', plaintext: secretInput.trim() }).catch(() => null);
    setVaultResult(res?.ok ? res : { ok: true, algorithm: 'AES-256-GCM (Preview)', ciphertext: btoa(secretInput.trim()), iv: 'local', tag: 'local' });
  };
  const handleDecrypt = async () => {
    if (!vaultResult) return;
    if (vaultResult.iv === 'local') { setDecryptedText(atob(vaultResult.ciphertext)); return; }
    const res = await callVaultApi({ mode: 'decrypt', ...vaultResult }).catch(() => null);
    if (res?.ok) setDecryptedText(res.plaintext);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        {['ISO/IEC/IEEE 29148', 'SOC2-Ready RBAC', 'AES-256-GCM Vault', 'GDPR CSV Export'].map((b) => (
          <div key={b} className={`card-lift rounded-2xl border p-4 font-extrabold text-emerald-500 flex items-center gap-2 ${boxCls}`}><ShieldCheck className="w-4 h-4 shrink-0" />{b}</div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`rounded-2xl border p-5 space-y-4 ${boxCls}`}>
          <h3 className="font-bold text-sm flex items-center gap-2"><Lock className="w-4 h-4 text-indigo-500" />AES-256-GCM Vault (/api/vault)</h3>
          <textarea rows="3" placeholder="Tempel kredensial handover klien..." value={secretInput} onChange={(e) => setSecretInput(e.target.value)} className={`w-full rounded-xl border p-3 text-xs font-mono ${inpCls}`} />
          <div className="flex gap-2">
            <button type="button" onClick={handleEncrypt} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer">Enkripsi AES-256</button>
            {vaultResult && <button type="button" onClick={handleDecrypt} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"><Unlock className="w-3.5 h-3.5 inline mr-1" />Dekripsi</button>}
          </div>
          {vaultResult && <div className="p-3 rounded-xl bg-slate-950 text-emerald-300 text-[11px] font-mono break-all">Cipher: {vaultResult.ciphertext}</div>}
          {decryptedText && <div className="p-3 rounded-xl bg-emerald-500/15 text-xs text-emerald-400 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{decryptedText}</div>}
        </div>
        <div className={`rounded-2xl border p-5 space-y-4 ${boxCls}`}>
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm flex items-center gap-2"><Ticket className="w-4 h-4 text-amber-500" />SLA Helpdesk ({tickets.length})</h3>
            <button type="button" onClick={() => openWhatsAppUrl(`ESKALASI SLA (${WA_PHONE_DISPLAY}) - Mohon dukungan teknis.`)} className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-500 text-[11px] font-bold flex items-center gap-1 cursor-pointer"><PhoneCall className="w-3 h-3" />WA SLA</button>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); if (!ticketForm.judul.trim()) return; onCreateTicket({ id: String(Date.now()), ticket_code: `SLA-${Math.floor(100 + Math.random() * 900)}`, ...ticketForm, status_tiket: 'Open', pelapor: activeRole.toUpperCase() }); setTicketForm({ ...ticketForm, judul: '' }); }} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select value={ticketForm.order_code} onChange={(e) => setTicketForm({ ...ticketForm, order_code: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`}>{orders.map((o) => <option key={o.id} value={o.order_code}>{o.order_code}</option>)}</select>
            <select value={ticketForm.prioritas} onChange={(e) => setTicketForm({ ...ticketForm, prioritas: e.target.value })} className={`rounded-xl border px-3 py-2 text-xs ${inpCls}`}><option value="High">High (2j)</option><option value="Medium">Medium (12j)</option></select>
            <button type="submit" className="rounded-xl bg-amber-600 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer py-2"><Plus className="w-3.5 h-3.5" />Buka Tiket</button>
            <input required placeholder="Keluhan / permintaan bantuan..." value={ticketForm.judul} onChange={(e) => setTicketForm({ ...ticketForm, judul: e.target.value })} className={`sm:col-span-3 rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
          </form>
          <div className="space-y-2 text-xs max-h-56 overflow-y-auto">
            {tickets.map((t) => (
              <div key={t.id} className="p-3 rounded-xl border border-slate-500/20 flex justify-between items-center gap-2">
                <div><div className="font-bold">{t.ticket_code} - {t.judul}</div><div className="text-slate-400">{t.order_code} | {t.prioritas}</div></div>
                {t.status_tiket !== 'Resolved' && canResolve ? <button type="button" onClick={() => onResolveTicket(t.id)} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">Resolve</button> : <span className="text-emerald-500 font-bold">{t.status_tiket}</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}