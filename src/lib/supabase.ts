import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
);

export const LINE_OA_ID =
  (import.meta.env.VITE_LINE_OA_ID as string) || '@415abzpq';

export const LINE_LIFF_ID =
  (import.meta.env.VITE_LINE_LIFF_ID as string) || '';

export const N8N_STATUS_WEBHOOK_URL =
  (import.meta.env.VITE_N8N_STATUS_WEBHOOK_URL as string) || '';
