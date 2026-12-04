export default async function handler(req, res) {
  const hasSupabase = Boolean(
    (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL) &&
    (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY)
  );
  res.status(200).json({
    ok: true,
    brand: 'Ghani Jasa Secsion - Global Enterprise OS v8.0',
    domain: 'app.syifanur.my.id',
    whatsapp: '+62 895-6226-68417',
    ai_support_engine: process.env.OPENROUTER_API_KEY ? 'OpenRouter Live AI' : 'Role-Aware Built-in Copilot',
    runtime: 'Vercel Serverless Node.js (100% No-Docker)',
    supabase_configured: hasSupabase,
    timestamp: new Date().toISOString()
  });
}