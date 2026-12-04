import React, { useState, useEffect } from 'react';
import DashboardLayout from './layouts/DashboardLayout';
import CommandPalette from './components/CommandPalette';
import AiSupportWidget from './components/AiSupportWidget';
import AgencyHub from './pages/AgencyHub';
import FutureEcosystem from './pages/FutureEcosystem';
import PmoPlanning from './pages/PmoPlanning';
import TechnoPlanning from './pages/TechnoPlanning';
import DataSciencePlanning from './pages/DataSciencePlanning';
import CyberSecurityPlanning from './pages/CyberSecurityPlanning';
import GovernanceEthicsPlanning from './pages/GovernanceEthicsPlanning';
import ProductShowcase from './pages/ProductShowcase';
import KatalogOrder from './pages/KatalogOrder';
import PortalKlien from './pages/PortalKlien';
import KanbanBoard from './pages/KanbanBoard';
import CrmIntelligence from './pages/CrmIntelligence';
import VaultSlaSupport from './pages/VaultSlaSupport';
import SimAsetUnugha from './pages/SimAsetUnugha';
import DeveloperApiAudit from './pages/DeveloperApiAudit';
import { isSupabaseLive } from './services/supabaseClient';
import { checkBackendHealth } from './services/apiService';
import { loadPersisted, formatMoney } from './utils/assetCode';

const INIT_ORDERS = [
  { id: 'o-1', order_code: 'WC-2026-1001', klien_nama: 'Portal Akademik & UMKM Cilacap', paket_layanan: 'Global Enterprise ERP (10 mod)', total_biaya: 10500000, dp_50: 5250000, milestone_aktif: 4, status_bayar: 'DP 50% Lunas', signed_bast: '' },
  { id: 'o-2', order_code: 'WC-2026-1002', klien_nama: 'Singapore Remote SaaS MVP', paket_layanan: 'Startup Landing & MVP (6 mod)', total_biaya: 7900000, dp_50: 3950000, milestone_aktif: 2, status_bayar: 'DP 50% Lunas', signed_bast: '' }
];
const INIT_TASKS = [
  { id: 'tk-1', order_code: 'WC-2026-1001', judul: 'Integrasi Penuh 6 Modul MK Semester 5', stage: 'Production', prioritas: 'High', story_points: 8 },
  { id: 'tk-2', order_code: 'WC-2026-1002', judul: 'Audit SEO Google Search & Sitemap XML', stage: 'Staging QA', prioritas: 'High', story_points: 5 }
];
const INIT_MESSAGES = [
  { id: 'c-1', order_code: 'WC-2026-1001', pengirim: 'PROJECT MANAGER', role_pengirim: 'project_manager', pesan: 'Seluruh modul perencanaan Semester 5 (PMO, BMC, Data Science, Cyber Security, CRM, Etika Profesi) telah aktif!', waktu: '12:55' }
];
const INIT_CUSTOMERS = [
  { id: 'u-1', nama_klien: 'Daniel Tan', instansi: 'FinEdge Pte Ltd (Singapore)', segmen: 'Global Startup', spending_score: 96, estimasi_budget: 24000000, kontak_wa: '+65 xxxx' },
  { id: 'u-2', nama_klien: 'H. Ahmad Fauzi', instansi: 'RSIA Harapan Cilacap', segmen: 'VIP Enterprise', spending_score: 92, estimasi_budget: 14500000, kontak_wa: '0812xxxx' }
];
const INIT_TICKETS = [
  { id: 't-1', ticket_code: 'SLA-201', order_code: 'WC-2026-1001', judul: 'Verifikasi SSL & Google Search Indexing', prioritas: 'High', status_tiket: 'Resolved', pelapor: 'SUPER ADMIN' }
];
const INIT_ASSETS = [
  { id: 'a-1', kode_aset: 'UGH-MMD-2026-000001', nama_aset: 'Proyektor Epson EB-X500', lokasi_aktif: 'Gedung Al-Ghazali R.201', status: 'Tersedia', nilai_perolehan: 6850000, is_active: true },
  { id: 'a-2', kode_aset: 'UGH-TIK-2026-000001', nama_aset: 'Switch Managed Mikrotik CRS326', lokasi_aktif: 'Lab Jaringan UNUGHA', status: 'Dipinjam', nilai_perolehan: 4200000, is_active: true }
];
const INIT_AUDITS = [
  { id: 'log-1', aktor: 'SYSTEM', role_aktor: 'super_admin', aksi: 'SEMESTER5_FULL', entitas_id: 'ghani-jasa-secsion', ringkasan: 'Seluruh 6 Modul Perencanaan MK Semester 5 + SIM-ASET aktif', waktu: 'Baru saja' }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('hub');
  const [activeRole, setActiveRole] = useState('super_admin');
  const [dark, setDark] = useState(() => loadPersisted('ghani_v9_dark', false));
  const [lang, setLang] = useState(() => loadPersisted('ghani_v9_lang', 'ID'));
  const [currency, setCurrency] = useState(() => loadPersisted('ghani_v9_curr', 'IDR'));
  const [backendOk, setBackendOk] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [toast, setToast] = useState('');

  const [orders, setOrders] = useState(() => loadPersisted('ghani_v8_orders', INIT_ORDERS));
  const [tasks, setTasks] = useState(() => loadPersisted('ghani_v8_tasks', INIT_TASKS));
  const [messages, setMessages] = useState(() => loadPersisted('ghani_v8_msgs', INIT_MESSAGES));
  const [customers, setCustomers] = useState(() => loadPersisted('ghani_v8_crm', INIT_CUSTOMERS));
  const [tickets, setTickets] = useState(() => loadPersisted('ghani_v8_tickets', INIT_TICKETS));
  const [assets, setAssets] = useState(() => loadPersisted('ghani_v8_assets', INIT_ASSETS));
  const [audits, setAudits] = useState(() => loadPersisted('ghani_v8_audits', INIT_AUDITS));

  useEffect(() => { try { localStorage.setItem('ghani_v9_dark', JSON.stringify(dark)); } catch {} }, [dark]);
  useEffect(() => { try { localStorage.setItem('ghani_v9_lang', JSON.stringify(lang)); } catch {} }, [lang]);
  useEffect(() => { try { localStorage.setItem('ghani_v9_curr', JSON.stringify(currency)); } catch {} }, [currency]);
  useEffect(() => { try { localStorage.setItem('ghani_v8_orders', JSON.stringify(orders)); } catch {} }, [orders]);
  useEffect(() => { try { localStorage.setItem('ghani_v8_tasks', JSON.stringify(tasks)); } catch {} }, [tasks]);
  useEffect(() => { try { localStorage.setItem('ghani_v8_msgs', JSON.stringify(messages)); } catch {} }, [messages]);
  useEffect(() => { try { localStorage.setItem('ghani_v8_crm', JSON.stringify(customers)); } catch {} }, [customers]);
  useEffect(() => { try { localStorage.setItem('ghani_v8_tickets', JSON.stringify(tickets)); } catch {} }, [tickets]);
  useEffect(() => { try { localStorage.setItem('ghani_v8_assets', JSON.stringify(assets)); } catch {} }, [assets]);
  useEffect(() => { try { localStorage.setItem('ghani_v8_audits', JSON.stringify(audits)); } catch {} }, [audits]);
  useEffect(() => { checkBackendHealth().then((h) => setBackendOk(Boolean(h && h.ok))); }, []);

  const notify = (m) => { setToast(m); setTimeout(() => setToast(''), 2600); };
  const pushAudit = (aksi, entitas_id, ringkasan) => {
    setAudits((p) => [{ id: String(Date.now()), aktor: activeRole.toUpperCase(), role_aktor: activeRole, aksi, entitas_id, ringkasan, waktu: new Date().toLocaleTimeString('id-ID') }, ...p]);
  };

  const aiContext = {
    orderCount: orders.length,
    totalRevenueLabel: formatMoney(orders.reduce((s, o) => s + Number(o.total_biaya || 0), 0), currency),
    openTickets: tickets.filter((t) => t.status_tiket !== 'Resolved').length,
    assetCount: assets.filter((a) => a.is_active).length
  };

  return (
    <DashboardLayout activeTab={activeTab} setActiveTab={setActiveTab} activeRole={activeRole} setActiveRole={(r) => { setActiveRole(r); notify(`Role: ${r.replace('_', ' ').toUpperCase()}`); }} isLive={isSupabaseLive} backendOk={backendOk} onOpenPalette={() => setPaletteOpen(true)} onOpenAi={() => setAiOpen(true)} dark={dark} setDark={setDark} lang={lang} setLang={setLang} currency={currency} setCurrency={setCurrency} toast={toast}>
      <CommandPalette open={paletteOpen} setOpen={setPaletteOpen} onSelectTab={setActiveTab} />
      <AiSupportWidget open={aiOpen} setOpen={setAiOpen} activeRole={activeRole} context={aiContext} lang={lang} dark={dark} />

      {activeTab === 'hub' && <AgencyHub orders={orders} customers={customers} tasks={tasks} assets={assets} audits={audits} dark={dark} lang={lang} currency={currency} activeRole={activeRole} onNavigate={setActiveTab} onOpenAi={() => setAiOpen(true)} />}
      {activeTab === 'ecosystem' && <FutureEcosystem dark={dark} currency={currency} />}
      {activeTab === 'pmo' && <PmoPlanning activeRole={activeRole} dark={dark} lang={lang} currency={currency} onAudit={pushAudit} />}
      {activeTab === 'techno' && <TechnoPlanning activeRole={activeRole} dark={dark} lang={lang} currency={currency} onAudit={pushAudit} />}
      {activeTab === 'datascience' && <DataSciencePlanning activeRole={activeRole} dark={dark} lang={lang} currency={currency} onAudit={pushAudit} />}
      {activeTab === 'cybersec' && <CyberSecurityPlanning activeRole={activeRole} dark={dark} onAudit={pushAudit} />}
      {activeTab === 'ethics' && <GovernanceEthicsPlanning activeRole={activeRole} dark={dark} onAudit={pushAudit} />}
      {activeTab === 'produk' && <ProductShowcase dark={dark} currency={currency} onGoOrder={() => setActiveTab('katalog')} />}
      {activeTab === 'katalog' && <KatalogOrder dark={dark} lang={lang} currency={currency} onCreateOrder={(o) => { setOrders((p) => [o, ...p]); pushAudit('CREATE_ORDER', o.order_code, o.klien_nama); notify(`Order ${o.order_code} dibuat`); setActiveTab('portal'); }} />}
      {activeTab === 'portal' && <PortalKlien orders={orders} messages={messages} activeRole={activeRole} dark={dark} currency={currency} onAdvanceOrder={(id) => setOrders((p) => p.map((o) => { if (o.id !== id || o.milestone_aktif >= 5) return o; const n = o.milestone_aktif + 1; pushAudit('MILESTONE_UP', o.order_code, `Fase ${n}/5`); notify(`Fase ${n}/5`); return { ...o, milestone_aktif: n, status_bayar: n === 5 ? 'Lunas 100% (BAST)' : 'DP 50% Lunas' }; }))} onSignBast={(id, d) => { setOrders((p) => p.map((o) => (o.id === id ? { ...o, signed_bast: d } : o))); if (d) notify('E-Signature BAST sah!'); }} onSendMessage={(m) => { setMessages((p) => [...p, m]); notify('Pesan terkirim'); }} />}
      {activeTab === 'kanban' && <KanbanBoard orders={orders} tasks={tasks} activeRole={activeRole} dark={dark} onAddTask={(t) => { setTasks((p) => [t, ...p]); notify('Task ditambah'); }} onMoveTask={(id, st) => { setTasks((p) => p.map((t) => (t.id === id ? { ...t, stage: st } : t))); notify(`Pindah ke ${st}`); }} />}
      {activeTab === 'crm' && <CrmIntelligence customers={customers} activeRole={activeRole} dark={dark} currency={currency} onAddCustomer={(c) => { setCustomers((p) => [c, ...p]); notify('Prospek ditambah'); }} onImportCustomers={(list) => { setCustomers((p) => [...list, ...p]); notify(`${list.length} CSV diimpor`); }} onConvertToOrder={(c) => { const o = { id: String(Date.now()), order_code: `WC-2026-${Math.floor(1000 + Math.random() * 9000)}`, klien_nama: `${c.nama_klien} (${c.instansi})`, paket_layanan: 'WebApp Custom', total_biaya: c.estimasi_budget || 6500000, dp_50: (c.estimasi_budget || 6500000) * 0.5, milestone_aktif: 1, status_bayar: 'Menunggu DP 50%', signed_bast: '' }; setOrders((p) => [o, ...p]); notify(`Order ${o.order_code} dibuat`); setActiveTab('portal'); }} />}
      {activeTab === 'vault' && <VaultSlaSupport orders={orders} tickets={tickets} activeRole={activeRole} dark={dark} onCreateTicket={(t) => { setTickets((p) => [t, ...p]); notify(`Tiket ${t.ticket_code} dibuka`); }} onResolveTicket={(id) => { setTickets((p) => p.map((t) => (t.id === id ? { ...t, status_tiket: 'Resolved' } : t))); notify('Tiket selesai'); }} />}
      {activeTab === 'simaset' && <SimAsetUnugha assets={assets} activeRole={activeRole} dark={dark} currency={currency} onAddAsset={(a) => { setAssets((p) => [a, ...p]); pushAudit('CREATE_ASSET', a.kode_aset, a.nama_aset); notify(`Aset ${a.kode_aset} tersimpan`); }} onSoftDelete={(id) => { setAssets((p) => p.map((a) => (a.id === id ? { ...a, status: 'Nonaktif', is_active: false } : a))); notify('Soft-delete berhasil'); }} />}
      {activeTab === 'api' && <DeveloperApiAudit audits={audits} dark={dark} />}
    </DashboardLayout>
  );
}