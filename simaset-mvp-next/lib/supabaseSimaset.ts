import { createClient, SupabaseClient } from '@supabase/supabase-js';

export type AssetCondition = 'BAIK' | 'RUSAK_RINGAN' | 'RUSAK_BERAT' | 'PERBAIKAN';

export interface SimAsetRecord {
  id?: string;
  asset_code: string;
  asset_name: string;
  category: string;
  location: string;
  unit_owner: string;
  condition: AssetCondition;
  acquisition_year: number;
  acquisition_value: number;
  notes?: string | null;
  created_at?: string;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
export const SIMASET_SCHEMA = process.env.NEXT_PUBLIC_SIMASET_SCHEMA || 'akademik';

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('YOUR_PROJECT_REF') &&
  !supabaseAnonKey.includes('YOUR_PUBLIC_ANON_KEY');

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!cachedClient) {
    cachedClient = createClient(
      supabaseUrl || 'https://placeholder.supabase.co',
      supabaseAnonKey || 'placeholder-anon-key',
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      }
    );
  }
  return cachedClient;
}

export function simasetTable() {
  return getSupabaseClient().schema(SIMASET_SCHEMA).from('simaset_assets');
}