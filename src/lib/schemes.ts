import type { Json } from '../types/database';
import { pickFreeSlug, slugify } from './slug';

/**
 * Ruang lingkup di dalam skema, mis. "Penelitian Dosen Pemula (PDP)".
 * Ditampilkan di halaman sendiri: /program/:slug/:scopeSlug.
 */
export type Scope = {
  slug: string;
  name: string;
  description: string;
  outputs: string[];
  requirements: string[];
};

/** Skema pendanaan dalam program, mis. "Skema Penelitian Dasar" (TKT 1–3). */
export type Scheme = {
  name: string;
  tkt_start: number | null;
  tkt_end: number | null;
  scopes: Scope[];
};

type JsonObject = { [key: string]: Json | undefined };

const isObject = (v: Json | undefined): v is JsonObject =>
  v !== null && typeof v === 'object' && !Array.isArray(v);

const str = (v: Json | undefined): string => (typeof v === 'string' ? v.trim() : '');

const strList = (v: Json | undefined): string[] =>
  Array.isArray(v) ? v.map((s) => (typeof s === 'string' ? s.trim() : '')).filter(Boolean) : [];

const level = (v: Json | undefined): number | null =>
  typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 9 ? v : null;

function parseScope(raw: Json | undefined): Scope | null {
  if (!isObject(raw)) return null;
  const name = str(raw.name);
  const slug = str(raw.slug);
  if (!name || !slug) return null;
  return {
    slug,
    name,
    description: str(raw.description),
    outputs: strList(raw.outputs),
    requirements: strList(raw.requirements),
  };
}

/**
 * Kolom `programs.schemes` (jsonb) → daftar skema. Entri yang bentuknya tidak valid dibuang
 * agar data rusak tidak memecah halaman. TKT hanya dipakai bila keduanya valid dan awal ≤ akhir.
 */
export function parseSchemes(raw: Json): Scheme[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((s) => {
    if (!isObject(s)) return [];
    const name = str(s.name);
    if (!name) return [];
    const start = level(s.tkt_start);
    const end = level(s.tkt_end);
    const tktOk = start !== null && end !== null && start <= end;
    const scopes = Array.isArray(s.scopes)
      ? s.scopes.map(parseScope).filter((x): x is Scope => x !== null)
      : [];
    return [
      {
        name,
        tkt_start: tktOk ? start : null,
        tkt_end: tktOk ? end : null,
        scopes,
      },
    ];
  });
}

/** Cari ruang lingkup berdasarkan slug beserta skemanya. */
export function findScope(
  schemes: Scheme[],
  scopeSlug: string,
): { scheme: Scheme; scope: Scope } | null {
  for (const scheme of schemes) {
    const scope = scheme.scopes.find((s) => s.slug === scopeSlug);
    if (scope) return { scheme, scope };
  }
  return null;
}

/**
 * Lengkapi slug ruang lingkup yang masih kosong: dibuat dari nama, unik dalam satu program
 * (`-2`, `-3`, … bila sudah dipakai). Slug yang sudah ada tidak diubah agar tautan lama tetap berlaku.
 */
export function assignScopeSlugs<T extends { slug: string; name: string }>(
  schemes: { scopes: T[] }[],
): string[][] {
  const taken = new Set(schemes.flatMap((s) => s.scopes.map((x) => x.slug).filter(Boolean)));
  return schemes.map((scheme) =>
    scheme.scopes.map((scope) => {
      if (scope.slug) return scope.slug;
      const slug = pickFreeSlug(slugify(scope.name) || 'ruang-lingkup', taken);
      taken.add(slug);
      return slug;
    }),
  );
}
