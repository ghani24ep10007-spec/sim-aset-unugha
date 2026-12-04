import React, { useState } from 'react';
import { ExternalLink, ZoomIn, Send, X, Sparkles } from 'lucide-react';
import { formatMoney, openWhatsAppUrl, WA_PHONE_DISPLAY } from '../utils/assetCode';

export const PRODUCT_ITEMS = [
  {
    id: 'prod-erp',
    cat: 'Enterprise ERP',
    title: 'SIM-ASET UNUGHA Enterprise',
    subtitle: 'Sistem Manajemen Aset Kampus & Instansi',
    img: '/products/sim-aset-erp.svg',
    demoUrl: 'https://app.syifanur.my.id/',
    priceIdr: 8500000,
    stack: ['React + Vite', 'Supabase Strict RLS', 'QR Label', 'Soft-Delete'],
    desc: 'Register aset kode permanen UGH-[KAT]-[THN]-[URUT], peminjaman, mutasi lokasi, stock opname fisik, export CSV, dan audit trail append-only.'
  },
  {
    id: 'prod-portal',
    cat: 'Agency & SaaS',
    title: 'WebCraft 5-Role Client Portal',
    subtitle: 'Agency OS + E-Signature BAST + Vault AES-256',
    img: '/products/client-portal.svg',
    demoUrl: 'https://ghani-jasa-secsion.vercel.app/',
    priceIdr: 7500000,
    stack: ['5-Role RBAC', 'AI Support', 'AES-256 Vault', 'E-Signature'],
    desc: 'Platform manajemen proyek agensi standar ISO/IEC/IEEE 29148 dengan 5 fase milestone, live chat revisi, dan tanda tangan digital BAST.'
  },
  {
    id: 'prod-pos',
    cat: 'UMKM & POS',
    title: 'POS Kasir UMKM Cloud',
    subtitle: 'Aplikasi Kasir Cepat & Laporan Penjualan Harian',
    img: '/products/pos-kasir.svg',
    demoUrl: 'https://kasir-umkm.pages.dev/',
    priceIdr: 5500000,
    stack: ['Offline PWA', 'Thermal 58mm', 'Stok Real-Time', 'Export CSV'],
    desc: 'Kasir modern untuk kafe, toko ritel, dan UMKM dengan cetak struk instan, perhitungan kembalian otomatis, dan tetap jalan saat offline.'
  },
  {
    id: 'prod-inv',
    cat: 'Agency & SaaS',
    title: 'Invoice Pro PDF & Split Billing',
    subtitle: 'Generator Invoice Komersial & DP 50%',
    img: '/products/invoice-pro.svg',
    demoUrl: 'https://invoice-pro.pages.dev/',
    priceIdr: 3500000,
    stack: ['PDF Print', 'IDR / USD', 'Auto Tax', 'Cloudflare CDN'],
    desc: 'Pembuat tagihan profesional lengkap dengan kalkulasi termin DP 50%, pajak otomatis, dan tampilan cetak PDF bersih.'
  },
  {
    id: 'prod-cms',
    cat: 'Company Profile',
    title: 'Corporate Profile & Portfolio CMS',
    subtitle: 'Website Perusahaan Cepat & SEO-Friendly',
    img: '/products/company-cms.svg',
    demoUrl: 'https://rizqighaniadinata.my.id/',
    priceIdr: 3500000,
    stack: ['SEO 98/100', 'Mobile-First', 'Cloudflare SSL', 'Analytics'],
    desc: 'Profil bisnis, katalog layanan, dan portofolio interaktif berkecepatan tinggi dengan keamanan HTTPS penuh.'
  },
  {
    id: 'prod-mvp',
    cat: 'UMKM & POS',
    title: 'Startup Bio-Link & Service Hub',
    subtitle: 'Landing Page Konversi Tinggi & Katalog WA',
    img: '/products/startup-mvp.svg',
    demoUrl: 'https://hub-link.pages.dev/',
    priceIdr: 1500000,
    stack: ['Sub-1s Load', 'WA Direct', 'Custom Domain', 'Rp 0 VPS'],
    desc: 'Halaman katalog jasa dan tautan bisnis profesional yang langsung mengarahkan calon pembeli ke WhatsApp bisnis Anda.'
  }
];

export default function ProductShowcase({ dark, currency, onGoOrder }) {
  const [cat, setCat] = useState('Semua');
  const [preview, setPreview] = useState(null);
  const boxCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const filtered = PRODUCT_ITEMS.filter((p) => cat === 'Semua' || p.cat === cat);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 text-[10px] font-bold mb-1">
            <Sparkles className="w-3 h-3" />VISUAL PRODUCT PORTFOLIO &amp; LIVE RESULTS
          </span>
          <h2 className="text-xl font-extrabold">Galeri Gambar Produk &amp; Hasil Proyek Ghani Jasa Secsion</h2>
          <p className="text-xs text-slate-400">Klik gambar untuk memperbesar pratinjau UI, buka demo live, atau pesan aplikasi serupa langsung via WA {WA_PHONE_DISPLAY}.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['Semua', 'Enterprise ERP', 'Agency & SaaS', 'UMKM & POS', 'Company Profile'].map((c) => (
            <button key={c} type="button" onClick={() => setCat(c)} className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${cat === c ? 'bg-indigo-600 text-white shadow' : boxCls + ' border'}`}>{c}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((item) => (
          <div key={item.id} className={`card-lift group rounded-3xl border overflow-hidden shadow-sm flex flex-col justify-between ${boxCls}`}>
            <div>
              <div className="relative overflow-hidden bg-slate-950 aspect-[16/10] cursor-pointer" onClick={() => setPreview(item)}>
                <img src={item.img} alt={item.title} className="w-full h-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/35 transition flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition px-3 py-1.5 rounded-full bg-white text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-xl">
                    <ZoomIn className="w-3.5 h-3.5" />Perbesar Gambar Produk
                  </span>
                </div>
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur text-emerald-300 text-[10px] font-bold border border-white/15">
                  {item.cat}
                </span>
              </div>
              <div className="p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-base leading-snug">{item.title}</h3>
                    <div className="text-xs text-slate-400">{item.subtitle}</div>
                  </div>
                  <span className="text-sm font-extrabold text-emerald-500 whitespace-nowrap tabular-nums">{formatMoney(item.priceIdr, currency)}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.stack.map((st) => <span key={st} className="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-400 text-[10px] font-bold">{st}</span>)}
                </div>
              </div>
            </div>

            <div className="px-5 pb-5 flex gap-2">
              <a href={item.demoUrl} target="_blank" rel="noreferrer" className="flex-1 py-2 rounded-xl bg-slate-500/15 hover:bg-slate-500/25 text-xs font-bold flex items-center justify-center gap-1.5 transition">
                <ExternalLink className="w-3.5 h-3.5" />Live Demo
              </a>
              <button type="button" onClick={() => openWhatsAppUrl(`Halo Mas Ghani (${WA_PHONE_DISPLAY}), saya tertarik memesan WebApp seperti hasil produk "${item.title}" (${formatMoney(item.priceIdr, currency)}).`)} className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition">
                <Send className="w-3.5 h-3.5" />Pesan via WA
              </button>
            </div>
          </div>
        ))}
      </div>

      {preview && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setPreview(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl animate-fade-up" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b border-slate-800 flex items-center justify-between text-white">
              <div><div className="font-extrabold text-sm">{preview.title}</div><div className="text-xs text-slate-400">{preview.subtitle}</div></div>
              <button type="button" onClick={() => setPreview(null)} className="p-1.5 rounded-lg hover:bg-slate-800 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <img src={preview.img} alt={preview.title} className="w-full max-h-[68vh] object-contain bg-slate-950" />
            <div className="p-4 flex flex-wrap items-center justify-between gap-3 bg-slate-900 text-white text-xs">
              <span>Estimasi Mulai: <strong className="text-emerald-400">{formatMoney(preview.priceIdr, currency)}</strong></span>
              <div className="flex gap-2">
                <button type="button" onClick={() => { setPreview(null); onGoOrder(); }} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold cursor-pointer">Hitung di Kalkulator</button>
                <button type="button" onClick={() => openWhatsAppUrl(`Halo Mas Ghani (${WA_PHONE_DISPLAY}), saya mau pesan produk "${preview.title}".`)} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold cursor-pointer">Order WA {WA_PHONE_DISPLAY}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}