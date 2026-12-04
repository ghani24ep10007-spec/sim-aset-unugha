function buildLocalReply(message, role, ctx = {}, lang = 'ID') {
  const q = String(message || '').toLowerCase();
  const isEn = lang === 'EN';
  const totalOrders = ctx.orderCount || 3;
  const totalOmzet = ctx.totalRevenueLabel || 'Rp 22.900.000';
  const openTickets = ctx.openTickets || 1;
  const activeAssets = ctx.assetCount || 2;

  if (q.includes('harga') || q.includes('paket') || q.includes('biaya') || q.includes('price') || q.includes('quote')) {
    return isEn
      ? `Our 4 Production Tiers: Startup MVP ($95), Company CMS ($222), POS & Commerce ($348), and Enterprise ERP/SIM-ASET ($538). All use 50% Deposit + 50% Handover. Click "Send WA (0895-6226-68417)" to lock your slot.`
      : `Berikut 4 Paket Standar Industri Ghani Jasa Secsion: Startup MVP (Rp 1,5 jt), Company Profile CMS (Rp 3,5 jt), POS Kasir UMKM (Rp 5,5 jt), dan Enterprise ERP / SIM-ASET (Rp 8,5 jt). Skema Split Invoice DP 50% + Pelunasan 50%. Langsung konsultasi via WA 0895-6226-68417!`;
  }
  if (q.includes('wa') || q.includes('kontak') || q.includes('hubungi') || q.includes('admin')) {
    return `Anda dapat terhubung langsung dengan tim Ghani Jasa Secsion di WhatsApp 0895-6226-68417 atau klik tombol hijau WhatsApp di sudut kiri bawah layar untuk konsultasi & kirim brief proyek.`;
  }
  if (q.includes('rls') || q.includes('keamanan') || q.includes('security') || q.includes('vault') || q.includes('aes')) {
    return `Arsitektur kami memakai Supabase PostgreSQL Row Level Security (RLS) ketat per role, Audit Trail Append-Only, trigger anti-hard-delete pada SIM-ASET UNUGHA, serta enkripsi AES-256-GCM asli di Serverless Vercel /api/vault.`;
  }
  if (role === 'super_admin') {
    return `AI CTO Copilot (Super Admin): Saat ini terpantau ${totalOrders} order aktif dengan total nilai ${totalOmzet}, ${openTickets} tiket SLA open, dan ${activeAssets} aset SIM-ASET aktif. Rekomendasi prioritas: konversi prospek VIP Enterprise di modul CRM dan selesaikan tiket SLA prioritas High.`;
  }
  if (role === 'project_manager') {
    return `AI Delivery Manager: Pantau papan Agile Kanban untuk memastikan task Staging QA segera naik ke Production sebelum jadwal E-Sign BAST Fase 5 bersama klien.`;
  }
  if (role === 'developer') {
    return `AI Tech Copilot: Semua endpoint Serverless (/api/health, /api/ai-support, /api/orders, /api/vault, /api/assets) berjalan 100% No-Docker di Vercel. Anda dapat menguji respons JSON langsung di modul OpenAPI Explorer.`;
  }
  if (role === 'finance') {
    return `AI Billing Analyst: Total nilai kontrak aktif saat ini ${totalOmzet} dengan skema Split Invoice DP 50% di Fase 1 dan Pelunasan 50% saat Handover BAST. Gunakan tombol Invoice di Portal Klien untuk cetak PDF instan.`;
  }
  return `Halo! Saya AI Support Concierge 24/7 Ghani Jasa Secsion. Tanyakan soal estimasi paket WebApp, contoh hasil produk visual (POS Kasir, SIM-ASET, Company Profile), alur kerja 5 milestone DP 50%, atau klik tombol WhatsApp 0895-6226-68417 untuk bicara langsung dengan Mas Ghani.`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).json({ ok: true, service: 'Ghani Jasa AI Support Copilot', status: 'READY' });
  }
  const { message, role = 'klien_portal', context = {}, lang = 'ID' } = req.body || {};
  if (!message) return res.status(400).json({ error: 'Pesan wajib diisi' });

  const openRouterKey = (process.env.OPENROUTER_API_KEY || '').trim();
  if (openRouterKey.length > 12) {
    try {
      const sysPrompt = `You are the official AI Support Copilot for Ghani Jasa Secsion (app.syifanur.my.id, WhatsApp 0895-6226-68417). Active user role: ${role}. Language: ${lang}. Context: ${JSON.stringify(context)}. Answer concisely, professionally, and helpfully.`;
      const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openRouterKey}`
        },
        body: JSON.stringify({
          model: 'openrouter/free',
          messages: [
            { role: 'system', content: sysPrompt },
            { role: 'user', content: String(message) }
          ]
        })
      });
      if (r.ok) {
        const data = await r.json();
        const reply = data?.choices?.[0]?.message?.content;
        if (reply) return res.status(200).json({ ok: true, engine: 'OpenRouter Live', reply });
      }
    } catch {
      // Fallback mulus ke Role-Aware Built-in Engine
    }
  }

  return res.status(200).json({
    ok: true,
    engine: 'Role-Aware Smart Copilot',
    reply: buildLocalReply(message, role, context, lang)
  });
}