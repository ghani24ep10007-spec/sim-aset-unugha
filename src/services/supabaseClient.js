import { createClient } from '@supabase/supabase-js';

const url = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseLive = Boolean(url.startsWith('http') && key.length > 20);
export const supabase = isSupabaseLive ? createClient(url, key) : null;