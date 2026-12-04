import { createClient } from '@supabase/supabase-js';
function getDb() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!url.startsWith('http') || key.length < 20) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}
export default async function handler(req, res) {
  const db = getDb();
  if (!db) return res.status(200).json({ ok: true, mode: 'preview', standard: 'SIM-ASET UNUGHA OpenAPI v1' });
  try {
    const { data, error } = await db.from('assets').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return res.status(200).json({ ok: true, mode: 'live', data: data || [] });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
}