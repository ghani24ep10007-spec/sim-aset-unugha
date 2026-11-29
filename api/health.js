export default async function handler(req, res) {
  const hasSupabase = Boolean(
    (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL) &&
    (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY)
  );
  res.status(200).json({
    ok: true,
    service: 'app.syifanur.my.id Serverless Backend',
    runtime: 'Vercel Node.js Serverless (100% No-Docker)',
    supabase_configured: hasSupabase,
    modules: ['SIM-ASET UNUGHA', 'WebCraft Agency 5-Role', 'AES-256-GCM Vault', 'Supabase RLS'],
    timestamp: new Date().toISOString()
  });
}