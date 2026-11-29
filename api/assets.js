import { createClient } from '@supabase/supabase-js';

function getServerClient() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!url.startsWith('http') || key.length < 20) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export default async function handler(req, res) {
  const supabase = getServerClient();
  if (!supabase) {
    return res.status(200).json({
      mode: 'preview',
      message: 'Backend Vercel aktif. Isi SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY di Vercel Settings untuk sinkronisasi live.'
    });
  }

  try {
    if (req.method === 'GET') {
      const { data: assets, error } = await supabase
        .from('assets')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json({ mode: 'live', data: assets || [] });
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      const action = body.action || 'create_asset';

      if (action === 'create_asset') {
        const { data, error } = await supabase.from('assets').insert([body.payload]).select().single();
        if (error) throw error;
        await supabase.from('audit_logs').insert([{
          aktor: body.aktor || 'Admin Sarpras',
          role_aktor: body.role || 'admin_sarpras',
          aksi: 'CREATE_ASSET',
          entitas: 'assets',
          entitas_id: data.kode_aset,
          detail_perubahan: data
        }]);
        return res.status(201).json({ ok: true, data });
      }

      if (action === 'soft_delete') {
        const { id, kode_aset } = body.payload || {};
        const { data, error } = await supabase
          .from('assets')
          .update({ status: 'Nonaktif', is_active: false, updated_at: new Date().toISOString() })
          .eq('id', id)
          .neq('status', 'Dipinjam')
          .select()
          .single();
        if (error) throw error;
        await supabase.from('audit_logs').insert([{
          aktor: body.aktor || 'Admin Sarpras',
          role_aktor: body.role || 'admin_sarpras',
          aksi: 'SOFT_DELETE_ASSET',
          entitas: 'assets',
          entitas_id: kode_aset || id,
          detail_perubahan: { status: 'Nonaktif', is_active: false }
        }]);
        return res.status(200).json({ ok: true, data });
      }

      if (action === 'mutate_asset') {
        const p = body.payload || {};
        await supabase.from('asset_assignments').insert([p]);
        const { data, error } = await supabase
          .from('assets')
          .update({
            lokasi_aktif: p.lokasi_tujuan,
            unit_aktif: p.unit_tujuan,
            penanggung_jawab: p.penanggung_jawab_baru,
            updated_at: new Date().toISOString()
          })
          .eq('id', p.asset_id)
          .select()
          .single();
        if (error) throw error;
        await supabase.from('audit_logs').insert([{
          aktor: body.aktor || 'Pengelola Aset',
          role_aktor: body.role || 'pengelola_aset',
          aksi: 'MUTASI_ASET',
          entitas: 'asset_assignments',
          entitas_id: data.kode_aset,
          detail_perubahan: p
        }]);
        return res.status(200).json({ ok: true, data });
      }
    }

    return res.status(405).json({ error: 'Method tidak didukung' });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Gagal memproses permintaan aset' });
  }
}