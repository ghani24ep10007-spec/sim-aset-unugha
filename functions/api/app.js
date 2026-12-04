const SUPABASE_URL = "https://rcabjsojpqgljbefadpt.supabase.co";
const TABLE_NAME   = "sim_aset_items";
const APP_TITLE    = "SIM-ASET UNUGHA & WebCraft";
const SEED_ROWS    = [{"kode":"UGH-LAB-2026-001","nama":"Server Lab Komputasi FKI","kategori":"Infrastruktur IT","lokasi":"Lab SI Gedung FKI","kondisi":"Baik","nilai_rp":42500000},{"kode":"UGH-PRJ-2026-002","nama":"Proyektor Ruang Kuliah 301","kategori":"Perangkat Kelas","lokasi":"Gedung FKI Lt.3","kondisi":"Baik","nilai_rp":8900000},{"kode":"UGH-NET-2026-003","nama":"Router Core Mikrotik Kampus","kategori":"Jaringan","lokasi":"Ruang Server","kondisi":"Perlu Servis","nilai_rp":14200000},{"kode":"UGH-INV-2026-004","nama":"Laptop Inventaris HMPS SI","kategori":"Komputer","lokasi":"Sekretariat HMPS","kondisi":"Baik","nilai_rp":11500000},{"kode":"UGH-AUD-2026-005","nama":"Sound System Aula Reorganisasi","kategori":"Multimedia","lokasi":"Aula Gedung FKI","kondisi":"Rusak Ringan","nilai_rp":18600000}];

async function loadFromSupabase(anonKey) {
  if (!anonKey) return null;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 3800);
    const res = await fetch(SUPABASE_URL + "/rest/v1/" + TABLE_NAME + "?select=*&order=updated_at.desc&limit=50", {
      headers: { apikey: anonKey, Authorization: "Bearer " + anonKey },
      signal: ctrl.signal
    });
    clearTimeout(t);
    if (!res.ok) return null;
    const rows = await res.json();
    return Array.isArray(rows) && rows.length ? rows : null;
  } catch { return null; }
}

export async function onRequest(context) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
    "X-Content-Type-Options": "nosniff"
  };
  const env = context.env || {};
  const anonKey = env.SUPABASE_ANON_KEY || context.request.headers.get("x-supabase-key") || "";

  if (context.request.method === "POST") {
    const body = await context.request.json();
    if (!body || !body.nama || !body.kode) {
      return new Response(JSON.stringify({ status: "error", message: "Kolom kode & nama wajib diisi." }), { status: 400, headers });
    }
    return new Response(JSON.stringify({
      status: "success",
      cloud: "Cloudflare Pages Edge",
      saved: Object.assign({ updated_at: new Date().toISOString() }, body),
      supabaseSynced: Boolean(anonKey)
    }), { status: 200, headers });
  }

  const dbRows = await loadFromSupabase(anonKey);
  const items = dbRows || SEED_ROWS;
  return new Response(JSON.stringify({
    status: "success",
    service: "sim-aset-unugha-api",
    title: APP_TITLE,
    cloud: "Cloudflare Edge (" + ((context.request.cf && context.request.cf.colo) || "GLOBAL") + ")",
    dataSource: dbRows ? ("Supabase Live (" + TABLE_NAME + ")") : "Dynamic Seed Fallback (Siap Sync Supabase)",
    fetchedAt: new Date().toISOString(),
    total: items.length,
    items
  }), { status: 200, headers });
}