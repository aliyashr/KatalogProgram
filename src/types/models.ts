// Bentuk data yang dikirim API (`/api/*`) dan dipakai seluruh frontend.
// Server membentuknya dari baris Prisma di `server/serialize.ts`. Nama field = nama kolom DB.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  sort_order: number;
}

export interface Program {
  id: string;
  slug: string;
  category_id: number;
  title: string;
  summary: string | null;
  about: string | null;
  goals: string[];
  requirements: string[];
  outputs: string[];
  org: string | null;
  unit: string | null;
  funding_source: string | null;
  funding_detail: string | null;
  duration: string | null;
  channel: string | null;
  tkt_start: number | null;
  tkt_end: number | null;
  /** YYYY-MM-DD */
  open_date: string | null;
  /** YYYY-MM-DD */
  close_date: string | null;
  is_always_open: boolean;
  apply_url: string | null;
  guide_url: string | null;
  timeline: Json;
  is_published: boolean;
  sort_order: number;
  /** ISO 8601 */
  created_at: string;
  /** ISO 8601 */
  updated_at: string;
  status_override: string | null;
  schemes: Json;
}
