import { createClient } from '@supabase/supabase-js';
import type { Database, Tables } from '../types/database';

export type Program = Tables<'programs'>;
export type Category = Tables<'categories'>;

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    'VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY belum diisi. Lihat docs/supabase-setup.md.',
  );
}

/** Client Supabase tunggal untuk seluruh aplikasi (hanya anon key). */
export const supabase = createClient<Database>(url, anonKey);
