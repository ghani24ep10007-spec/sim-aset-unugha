export async function checkBackendHealth() {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { ok: false, runtime: 'Local Dist Preview' };
    return await res.json();
  } catch {
    return { ok: false, runtime: 'Local Dist Preview' };
  }
}

export async function callVaultApi(payload) {
  const res = await fetch('/api/vault', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await res.json();
}

export async function askAiSupport({ message, role, context, lang }) {
  try {
    const res = await fetch('/api/ai-support', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, role, context, lang })
    });
    if (res.ok) return await res.json();
  } catch {}

  const q = String(message || '').toLowerCase();
  if (q.includes('harga') || q.includes('paket') || q.includes('biaya') || q.includes('price')) {
    return { ok: true, engine: 'Smart Copilot Local', reply: 'Paket Ghani Jasa Secsion: Startup MVP (Rp 1,5 jt), Company CMS (Rp 3,5 jt), POS UMKM (Rp 5,5 jt), dan Enterprise ERP/SIM-ASET (Rp 8,5 jt). Skema Split DP 50% + Pelunasan 50%. Klik tombol WA 0895-6226-68417 untuk mulai!' };
  }
  if (q.includes('rls') || q.includes('vault') || q.includes('aman') || q.includes('security')) {
    return { ok: true, engine: 'Smart Copilot Local', reply: 'Seluruh sistem diamankan Supabase Strict RLS, Audit Trail Append-Only, anti hard-delete SQL, dan enkripsi AES-256-GCM pada Vercel Serverless /api/vault.' };
  }
  if (role === 'super_admin') {
    return { ok: true, engine: 'AI CTO Copilot', reply: `Halo Super Admin! Ringkasan live: ${context.orderCount} order aktif (${context.totalRevenueLabel}), ${context.openTickets} tiket SLA open, ${context.assetCount} aset aktif. Prioritas: follow-up prospek VIP Enterprise di CRM dan verifikasi staging QA.` };
  }
  if (role === 'project_manager') {
    return { ok: true, engine: 'AI Delivery Copilot', reply: 'Halo Project Manager! Cek papan Agile Kanban untuk mendorong task Staging QA ke Production dan jadwalkan E-Sign BAST Fase 5 bersama klien.' };
  }
  if (role === 'developer') {
    return { ok: true, engine: 'AI Tech Architect', reply: 'Halo Developer! Backend berjalan 100% No-Docker di Vercel (/api/health, /api/ai-support, /api/orders, /api/vault, /api/assets). Uji langsung respons JSON di tab OpenAPI Explorer.' };
  }
  if (role === 'finance') {
    return { ok: true, engine: 'AI Billing Analyst', reply: `Halo Finance! Total nilai kontrak aktif ${context.totalRevenueLabel} dengan skema Split Invoice DP 50% + Pelunasan 50%. Anda dapat mencetak Invoice resmi PDF dari Portal Klien.` };
  }
  return { ok: true, engine: 'AI Customer Concierge', reply: 'Halo! Saya AI Support 24/7 Ghani Jasa Secsion. Anda bisa tanya estimasi biaya WebApp, lihat Galeri Hasil Produk (POS Kasir, SIM-ASET, CMS), atau langsung konsultasi ke WA 0895-6226-68417.' };
}

export async function probeEndpoint(path) {
  const t0 = performance.now();
  try {
    const res = await fetch(path);
    const ms = Math.round(performance.now() - t0);
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { json = { raw: text.slice(0, 200) }; }
    return { status: res.status, ms, data: json };
  } catch (err) {
    return { status: 0, ms: Math.round(performance.now() - t0), data: { error: err.message } };
  }
}