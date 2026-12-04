import React, { useState } from 'react';
import { ArrowRight, MessageSquare, Printer, FileCheck2, Send, X } from 'lucide-react';
import SignaturePad from '../components/SignaturePad';
import { formatMoney, WA_PHONE_DISPLAY } from '../utils/assetCode';

const MILESTONES = ['1. Discovery & SRS', '2. UI/UX System', '3. Serverless Build', '4. Staging & QA', '5. E-Sign BAST'];

export default function PortalKlien({ orders, messages, activeRole, dark, currency, onAdvanceOrder, onSignBast, onSendMessage }) {
  const [selectedCode, setSelectedCode] = useState(orders[0]?.order_code || '');
  const [chatInput, setChatInput] = useState('');
  const [docModal, setDocModal] = useState(null);
  const canManage = ['super_admin', 'project_manager', 'developer', 'finance'].includes(activeRole);
  const activeOrder = orders.find((o) => o.order_code === selectedCode) || orders[0];
  const orderChats = messages.filter((m) => m.order_code === activeOrder?.order_code);
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inpCls = dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {orders.map((o) => (
            <div key={o.id} onClick={() => setSelectedCode(o.order_code)} className={`card-lift rounded-2xl border p-5 space-y-3 cursor-pointer shadow-sm ${activeOrder?.order_code === o.order_code ? 'border-indigo-500 ring-2 ring-indigo-500/20 ' + boxCls : boxCls}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-extrabold text-indigo-500 text-sm">{o.order_code}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 text-[11px] font-bold">{o.status_bayar}</span>
                    {o.signed_bast && <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 text-[10px] font-bold">E-SIGNED</span>}
                  </div>
                  <h3 className="font-extrabold text-base mt-1">{o.klien_nama}</h3>
                  <div className="text-xs text-slate-400">{o.paket_layanan} | Total: <strong className="text-emerald-500">{formatMoney(o.total_biaya, currency)}</strong></div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" onClick={(e) => { e.stopPropagation(); setDocModal({ type: 'invoice', order: o }); }} className="px-3 py-1.5 rounded-lg bg-slate-500/15 text-xs font-bold flex items-center gap-1 cursor-pointer"><Printer className="w-3.5 h-3.5" />Invoice</button>
                  <button type="button" onClick={(e) => { e.stopPropagation(); setDocModal({ type: 'bast', order: o }); }} className="px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-500 text-xs font-bold flex items-center gap-1 cursor-pointer"><FileCheck2 className="w-3.5 h-3.5" />E-Sign BAST</button>
                  {canManage && o.milestone_aktif < 5 && <button type="button" onClick={(e) => { e.stopPropagation(); onAdvanceOrder(o.id); }} className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer">+20% <ArrowRight className="w-3.5 h-3.5" /></button>}
                </div>
              </div>
              <div className="grid grid-cols-5 gap-1.5 pt-1">
                {MILESTONES.map((m, idx) => <div key={m} className={`p-2 rounded-lg text-[10px] font-semibold border ${idx + 1 <= o.milestone_aktif ? 'bg-indigo-600 text-white border-indigo-500' : dark ? 'bg-slate-950 border-slate-800 text-slate-500' : 'bg-slate-100 border-slate-200 text-slate-400'}`}>{m}</div>)}
              </div>
            </div>
          ))}
        </div>

        <div className={`rounded-2xl border p-5 flex flex-col h-[500px] shadow-sm ${boxCls}`}>
          <div className="pb-3 border-b border-slate-500/20">
            <h3 className="font-bold text-sm flex items-center gap-2"><MessageSquare className="w-4 h-4 text-indigo-500" />Live Chat Revisi</h3>
            <div className="text-xs text-indigo-400 font-mono font-bold mt-0.5">{activeOrder?.order_code} - {activeOrder?.klien_nama}</div>
          </div>
          <div className="flex-1 overflow-y-auto py-3 space-y-2.5 text-xs">
            {orderChats.map((m) => (
              <div key={m.id} className={`p-3 rounded-xl border ${m.role_pengirim === 'klien_portal' ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-indigo-500/10 border-indigo-500/30'}`}>
                <div className="flex justify-between font-bold text-[11px] mb-1"><span>{m.pengirim}</span><span className="text-slate-400 font-mono">{m.waktu}</span></div>
                <div>{m.pesan}</div>
              </div>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); if (!chatInput.trim() || !activeOrder) return; onSendMessage({ id: String(Date.now()), order_code: activeOrder.order_code, pengirim: activeRole === 'klien_portal' ? activeOrder.klien_nama : activeRole.toUpperCase(), role_pengirim: activeRole, pesan: chatInput.trim(), waktu: new Date().toLocaleTimeString('id-ID') }); setChatInput(''); }} className="pt-3 border-t border-slate-500/20 flex gap-2">
            <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Tulis revisi atau update..." className={`flex-1 rounded-xl border px-3 py-2 text-xs ${inpCls}`} />
            <button type="submit" className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"><Send className="w-4 h-4" /></button>
          </form>
        </div>
      </div>

      {docModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="print-sheet bg-white text-slate-900 rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-fade-up">
            <div className="flex justify-between items-start border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs font-extrabold uppercase text-indigo-700">GHANI JASA SECSION | WA {WA_PHONE_DISPLAY}</div>
                <h3 className="text-xl font-extrabold mt-1">{docModal.type === 'invoice' ? 'INVOICE KOMERSIAL RESMI' : 'BERITA ACARA SERAH TERIMA (E-SIGN)'}</h3>
              </div>
              <button type="button" onClick={() => setDocModal(null)} className="no-print p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            {docModal.type === 'invoice' ? (
              <div className="space-y-2 text-xs">
                <div className="flex justify-between"><span>Klien</span><strong>{docModal.order.klien_nama}</strong></div>
                <div className="flex justify-between"><span>Total Kontrak</span><strong>{formatMoney(docModal.order.total_biaya, currency)}</strong></div>
                <div className="flex justify-between text-emerald-700"><span>Termin 1 - DP 50%</span><strong>{formatMoney(docModal.order.dp_50, currency)}</strong></div>
                <div className="flex justify-between text-indigo-700"><span>Termin 2 - Pelunasan 50%</span><strong>{formatMoney(docModal.order.dp_50, currency)}</strong></div>
              </div>
            ) : (
              <SignaturePad signedData={orders.find((x) => x.id === docModal.order.id)?.signed_bast || ''} onSigned={(d) => onSignBast(docModal.order.id, d)} />
            )}
            <div className="no-print flex justify-end pt-2 border-t border-slate-200">
              <button type="button" onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"><Printer className="w-4 h-4" />Cetak PDF</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}