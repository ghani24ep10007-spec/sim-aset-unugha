import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, X, Sparkles, PhoneCall, RotateCcw } from 'lucide-react';
import { askAiSupport } from '../services/apiService';
import { openWhatsAppUrl, WA_PHONE_DISPLAY } from '../utils/assetCode';

const ROLE_META = {
  super_admin: {
    title: 'AI CTO & Executive Copilot',
    badge: 'Super Admin Mode',
    grad: 'from-indigo-600 via-purple-600 to-emerald-500',
    prompts: ['Ringkasan omzet & prioritas hari ini', 'Audit keamanan RLS & Vault', 'Rekomendasi closing prospek VIP']
  },
  project_manager: {
    title: 'AI Delivery & Sprint Copilot',
    badge: 'PM Mode',
    grad: 'from-sky-600 to-indigo-600',
    prompts: ['Cek prioritas Kanban Sprint', 'Alur 5 fase ISO 29148', 'Draf update progres untuk klien']
  },
  developer: {
    title: 'AI Full-Stack Architect',
    badge: 'Dev Mode',
    grad: 'from-emerald-600 to-teal-600',
    prompts: ['Cek daftar endpoint /api/*', 'Status RLS Supabase & AES-256', 'Arsitektur No-Docker Vercel']
  },
  finance: {
    title: 'AI Billing & Cashflow Copilot',
    badge: 'Finance Mode',
    grad: 'from-amber-600 to-orange-600',
    prompts: ['Ringkasan omzet & Split DP 50%', 'Cara cetak Invoice PDF klien', 'Status pelunasan kontrak']
  },
  klien_portal: {
    title: 'AI Customer Support 24/7',
    badge: 'Pelanggan',
    grad: 'from-indigo-600 to-emerald-500',
    prompts: ['Daftar harga paket pembuatan WebApp', 'Bagaimana sistem DP 50%?', 'Hubungi WhatsApp 0895-6226-68417']
  }
};

export default function AiSupportWidget({ open, setOpen, activeRole, context, lang, dark }) {
  const meta = ROLE_META[activeRole] || ROLE_META.klien_portal;
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([]);
  const endRef = useRef(null);

  useEffect(() => {
    setMessages([{
      id: `welcome-${activeRole}`,
      sender: 'ai',
      engine: meta.badge,
      text: `Halo! Saya ${meta.title}. Klik salah satu tombol cepat di bawah atau ketik pertanyaan Anda.`
    }]);
  }, [activeRole]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, open]);

  const sendPrompt = async (textToSend) => {
    const clean = String(textToSend || '').trim();
    if (!clean || typing) return;
    setMessages((p) => [...p, { id: String(Date.now()), sender: 'user', text: clean }]);
    setInput('');
    setTyping(true);
    const res = await askAiSupport({ message: clean, role: activeRole, context, lang });
    setTimeout(() => {
      setMessages((p) => [...p, {
        id: String(Date.now() + 1),
        sender: 'ai',
        engine: res?.engine || 'AI Copilot',
        text: res?.reply || 'Maaf, coba ulangi pertanyaan Anda.'
      }]);
      setTyping(false);
    }, 350);
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`no-print fixed bottom-5 right-5 z-40 px-4 py-3 rounded-full bg-gradient-to-r ${meta.grad} text-white text-xs font-extrabold shadow-2xl flex items-center gap-2 cursor-pointer animate-pulse-ring transition hover:scale-105`}
        >
          <Bot className="w-4.5 h-4.5" />
          <span>AI Support ({meta.badge})</span>
        </button>
      )}

      {open && (
        <div className={`no-print fixed bottom-5 right-5 z-50 w-[92vw] sm:w-[390px] h-[520px] rounded-3xl shadow-2xl border flex flex-col overflow-hidden animate-fade-up ${dark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'}`}>
          <div className={`p-4 bg-gradient-to-r ${meta.grad} animate-aurora text-white flex items-center justify-between`}>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="font-extrabold text-sm leading-tight">{meta.title}</div>
                <div className="text-[11px] text-white/85 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                  Online 24/7 | Role: {meta.badge}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setMessages([{ id: 'reset', sender: 'ai', engine: meta.badge, text: `Sesi ${meta.title} dimulai ulang.` }])} className="p-1.5 rounded-lg hover:bg-white/20 cursor-pointer" title="Reset Chat"><RotateCcw className="w-4 h-4" /></button>
              <button type="button" onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-white/20 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${m.sender === 'user' ? 'bg-indigo-600 text-white rounded-br-sm' : dark ? 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-sm' : 'bg-slate-100 text-slate-800 rounded-bl-sm'}`}>
                  {m.sender === 'ai' && <div className="text-[10px] font-bold text-indigo-400 mb-1">{m.engine}</div>}
                  <div>{m.text}</div>
                </div>
              </div>
            ))}
            {typing && (
              <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-indigo-500/15">
                <span className="w-2 h-2 rounded-full bg-indigo-500 typing-dot" />
                <span className="w-2 h-2 rounded-full bg-indigo-500 typing-dot" />
                <span className="w-2 h-2 rounded-full bg-indigo-500 typing-dot" />
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className={`px-3 py-2 border-t flex gap-1.5 overflow-x-auto ${dark ? 'border-slate-800 bg-slate-900/60' : 'border-slate-100 bg-slate-50'}`}>
            {meta.prompts.map((p) => (
              <button key={p} type="button" onClick={() => sendPrompt(p)} className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border cursor-pointer transition ${dark ? 'bg-slate-900 border-slate-700 text-indigo-300 hover:border-indigo-400' : 'bg-white border-slate-200 text-indigo-700 hover:border-indigo-400'}`}>
                {p}
              </button>
            ))}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); sendPrompt(input); }} className={`p-3 border-t flex items-center gap-2 ${dark ? 'border-slate-800' : 'border-slate-200'}`}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Tanya AI Support atau ketik kebutuhan..." className={`flex-1 rounded-xl border px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 ${dark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`} />
            <button type="submit" className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"><Send className="w-4 h-4" /></button>
            <button type="button" onClick={() => openWhatsAppUrl(`Halo Ghani Jasa Secsion (${WA_PHONE_DISPLAY}), saya dari AI Support WebApp dan ingin lanjut konsultasi.`)} title="Lanjut ke WhatsApp" className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"><PhoneCall className="w-4 h-4" /></button>
          </form>
        </div>
      )}
    </>
  );
}