// Pindahkan data dari Supabase (lama) ke database Prisma (baru). Supabase HANYA DIBACA.
//
//   SUPABASE_DB_URL=postgresql://...supabase.com:5432/postgres  (Supabase → Settings → Database)
//   DATABASE_URL=postgresql://.../katalog                       (database baru)
//   npm run import:supabase -- --dry-run   # hanya baca & laporkan
//   npm run import:supabase                # salin data + unduh PDF Panduan
//
// - Kategori & program disalin apa adanya (id, slug, created_at, updated_at tetap) sehingga
//   tautan /program/:slug lama tetap berlaku. Aman dijalankan ulang (upsert berdasarkan id).
// - PDF Panduan di Supabase Storage (bucket `guides`) diunduh ke UPLOAD_DIR dan `guide_url`
//   ditulis ulang menjadi /uploads/guides/...; URL lain (mis. Google Drive) dibiarkan.
// - Akun admin TIDAK dipindah: buat ulang dengan `npm run admin:create`.
import 'dotenv/config';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';
import { slugify } from '../../src/lib/slug';
import { createDb } from '../db';
import { loadEnv } from '../env';
import { GUIDES_SUBDIR, GUIDE_MAX_BYTES } from '../routes/guides';

interface SourceCategory {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  sort_order: number;
}

interface SourceProgram {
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
  open_date: string | null;
  close_date: string | null;
  is_always_open: boolean;
  apply_url: string | null;
  guide_url: string | null;
  timeline: unknown;
  is_published: boolean;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
  status_override: string | null;
  schemes: unknown;
}

const STORAGE_GUIDE = /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\/guides\/(.+)$/;

/** URL publik Supabase Storage → path lokal yang sesuai GUIDE_PATH_PATTERN. */
function localGuidePath(url: string): { folder: string; name: string } | null {
  const m = STORAGE_GUIDE.exec(url);
  if (!m?.[1]) return null;
  const parts = decodeURIComponent(m[1]).split('/').filter(Boolean);
  const file = parts.pop() ?? '';
  const folder = slugify(parts.join('-')) || 'tanpa-slug';
  const name = `${slugify(file.replace(/\.pdf$/i, '')) || 'panduan'}.pdf`;
  return { folder, name };
}

function sameDatabase(a: string, b: string): boolean {
  const key = (u: string) => {
    const x = new URL(u);
    return `${x.hostname}:${x.port || '5432'}/${x.pathname}`;
  };
  try {
    return key(a) === key(b);
  } catch {
    return a === b;
  }
}

async function readSource(url: string): Promise<{
  categories: SourceCategory[];
  programs: SourceProgram[];
}> {
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    // Pengaman: seluruh sesi hanya-baca, jadi tidak mungkin menulis ke Supabase.
    await client.query('BEGIN READ ONLY');
    const categories = await client.query<SourceCategory>(
      'select id, slug, name, description, sort_order from public.categories order by id',
    );
    // Tanggal dibaca sebagai teks agar tidak tergeser zona waktu mesin.
    const programs = await client.query<SourceProgram>(`
      select id, slug, category_id, title, summary, about, goals, requirements, outputs,
             org, unit, funding_source, funding_detail, duration, channel,
             tkt_start, tkt_end, open_date::text as open_date, close_date::text as close_date,
             is_always_open, apply_url, guide_url, timeline, is_published, sort_order,
             created_at, updated_at, status_override, schemes
      from public.programs
      order by created_at`);
    await client.query('ROLLBACK');
    return { categories: categories.rows, programs: programs.rows };
  } finally {
    await client.end();
  }
}

async function downloadGuide(
  url: string,
  uploadDir: string,
): Promise<{ ok: true; localUrl: string } | { ok: false; reason: string }> {
  const target = localGuidePath(url);
  if (!target) return { ok: false, reason: 'bukan URL Storage Supabase' };
  const dir = path.join(uploadDir, GUIDES_SUBDIR, target.folder);
  const file = path.join(dir, target.name);
  const localUrl = `/uploads/${GUIDES_SUBDIR}/${target.folder}/${target.name}`;
  if (existsSync(file)) return { ok: true, localUrl };

  const res = await fetch(url);
  if (!res.ok) return { ok: false, reason: `HTTP ${res.status}` };
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > GUIDE_MAX_BYTES * 3) return { ok: false, reason: 'file terlalu besar' };
  if (buf.subarray(0, 5).toString('latin1') !== '%PDF-') return { ok: false, reason: 'bukan PDF' };
  await mkdir(dir, { recursive: true });
  await writeFile(file, buf);
  return { ok: true, localUrl };
}

async function main(): Promise<void> {
  const dryRun = process.argv.includes('--dry-run');
  const env = loadEnv();
  const sourceUrl = process.env.SUPABASE_DB_URL;
  if (!sourceUrl) {
    console.error('SUPABASE_DB_URL belum diisi (Supabase → Project Settings → Database).');
    process.exitCode = 1;
    return;
  }
  if (sameDatabase(sourceUrl, env.DATABASE_URL) || /supabase\.(co|com)/.test(env.DATABASE_URL)) {
    console.error('DATABASE_URL menunjuk ke Supabase. Impor hanya boleh ke database baru.');
    process.exitCode = 1;
    return;
  }

  console.log('Membaca data dari Supabase (read-only)…');
  const { categories, programs } = await readSource(sourceUrl);
  const guides = programs.filter((p) => p.guide_url && localGuidePath(p.guide_url));
  console.log(
    `Ditemukan ${categories.length} kategori, ${programs.length} program ` +
      `(${programs.filter((p) => p.is_published).length} terbit, ` +
      `${programs.filter((p) => p.tkt_start === null).length} tanpa TKT), ` +
      `${guides.length} PDF Panduan di Storage.`,
  );
  if (dryRun) {
    console.log('--dry-run: tidak ada yang ditulis.');
    return;
  }

  const db = createDb(env.DATABASE_URL);
  const failedGuides: string[] = [];
  let created = 0;
  let updated = 0;
  let unchanged = 0;
  try {
    for (const c of categories) {
      await db.category.upsert({ where: { id: c.id }, create: c, update: c });
    }

    for (const p of programs) {
      let guide_url = p.guide_url;
      if (guide_url && localGuidePath(guide_url)) {
        const result = await downloadGuide(guide_url, env.UPLOAD_DIR);
        if (result.ok) guide_url = result.localUrl;
        else failedGuides.push(`${p.slug}: ${result.reason} (${guide_url})`);
      }

      const data = {
        ...p,
        guide_url,
        timeline: (p.timeline ?? []) as object,
        schemes: (p.schemes ?? []) as object,
        open_date: p.open_date ? new Date(`${p.open_date}T00:00:00Z`) : null,
        close_date: p.close_date ? new Date(`${p.close_date}T00:00:00Z`) : null,
      };
      const existing = await db.program.findUnique({
        where: { id: p.id },
        select: { updated_at: true, guide_url: true },
      });
      if (!existing) {
        await db.program.create({ data });
        created++;
      } else if (
        existing.updated_at.getTime() === p.updated_at.getTime() &&
        existing.guide_url === guide_url
      ) {
        unchanged++;
      } else {
        // updated_at diisi eksplisit → trigger mempertahankan nilai dari Supabase.
        await db.program.update({ where: { id: p.id }, data });
        updated++;
      }
    }
  } finally {
    await db.$disconnect();
  }

  console.log(
    `Selesai: ${categories.length} kategori; program baru ${created}, diperbarui ${updated}, ` +
      `tidak berubah ${unchanged}; PDF dipindah ${guides.length - failedGuides.length}/${guides.length}.`,
  );
  if (failedGuides.length) {
    console.warn('PDF yang gagal dipindah (guide_url dibiarkan menunjuk ke Supabase):');
    failedGuides.forEach((f) => console.warn(`  - ${f}`));
    process.exitCode = 2;
  }
}

await main();
