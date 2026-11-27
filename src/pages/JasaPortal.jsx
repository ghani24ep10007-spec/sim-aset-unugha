import React, { useState } from 'react';
import { Briefcase, Printer, TrendingUp } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

const PACKAGES = {
  'Landing Page Bisnis': 1500000,
  'Company Profile + CMS': 3200000,
  'WebApp Custom Sistem Informasi': 6500000,
  'E-Commerce & Payment Gateway': 8500000,
};

export default function JasaPortal({ orders, onAddOrder, onAdvanceOrder }) {
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [pkg, setPkg] = useState('WebApp Custom Sistem Informasi');
  const [domain, setDomain] = useState('');
  const [brief, setBrief] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!clientName.trim() || !clientEmail.trim() || !brief.trim()) return;
    const code = `WC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    await onAddOrder({
      order_code: code,
      client_name: clientName.trim(),
      client_email: clientEmail.trim(),
      whatsapp: whatsapp.trim() || '-',
      package_name: pkg,
      budget: PACKAGES[pkg] || 3200000,
      domain_requested: domain.trim() || 'custom.syifanur.my.id',
      brief: brief.trim(),
      status: 'Menunggu Konfirmasi',
      payment_status: 'Menunggu DP',
      progress: 15,
    });
    setClientName(''); setClientEmail(''); setWhatsapp(''); setDomain(''); setBrief('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 print:hidden">
        <div className="flex items-center gap-2 mb-3">
          <Briefcase className="w-4 h-4 text-emerald-800" />
          <h2 className="text-base font-semibold text-slate-900">Portal Jasa WebApp — Ghani Jasa Secsion (Vercel + Supabase)</h2>
        </div>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input type="text" placeholder="Nama Klien / Instansi" value={clientName} onChange={(e) => setClientName(e.target.value)} required className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          <input type="email" placeholder="Email Klien" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} required className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          <input type="text" placeholder="WhatsApp Aktif" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          <select value={pkg} onChange={(e) => setPkg(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
            {Object.entries(PACKAGES).map(([name, price]) => (<option key={name} value={name}>{name} — {formatRupiah(price)}</option>))}
          </select>
          <input type="text" placeholder="Target Domain (mis. bisnis.my.id)" value={domain} onChange={(e) => setDomain(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          <input type="text" placeholder="Ringkasan Brief & Fitur" value={brief} onChange={(e) => setBrief(e.target.value)} required className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          <div className="sm:col-span-2 lg:col-span-3">
            <button type="submit" className="bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2 rounded-lg text-sm font-medium cursor-pointer">+ Buat Pesanan Jasa WebApp</button>
          </div>
        </form>
      </div>

      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-base font-semibold text-slate-900">History &amp; Pelacakan Proyek Klien (Live)</h2>
          <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 cursor-pointer print:hidden">
            <Printer className="w-3.5 h-3.5" /> Cetak Ringkasan / Invoice
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                <th className="py-2 pr-3">Kode</th>
                <th className="py-2 pr-3">Klien &amp; Domain</th>
                <th className="py-2 pr-3">Paket &amp; Nilai</th>
                <th className="py-2 pr-3">Progres</th>
                <th className="py-2 print:hidden">Aksi Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 pr-3 font-mono text-xs font-semibold text-emerald-900">{o.order_code}</td>
                  <td className="py-3 pr-3">
                    <div className="font-medium text-slate-900">{o.client_name}</div>
                    <div className="text-xs text-slate-500">{o.client_email} &bull; {o.domain_requested}</div>
                  </td>
                  <td className="py-3 pr-3">
                    <div className="text-xs font-medium">{o.package_name}</div>
                    <div className="text-xs text-emerald-700 font-semibold">{formatRupiah(o.budget)} ({o.payment_status})</div>
                  </td>
                  <td className="py-3 pr-3">
                    <div className="text-xs font-medium">{o.status} ({o.progress}%)</div>
                    <div className="w-28 h-2 bg-slate-200 rounded-full mt-1 overflow-hidden">
                      <div className="h-full bg-emerald-700" style={{ width: `${o.progress}%` }} />
                    </div>
                  </td>
                  <td className="py-3 print:hidden">
                    {o.progress < 100 ? (
                      <button onClick={() => onAdvanceOrder(o)} className="inline-flex items-center gap-1 text-xs bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1 rounded-md cursor-pointer">
                        <TrendingUp className="w-3.5 h-3.5" /> +25%
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-emerald-700">Selesai</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}