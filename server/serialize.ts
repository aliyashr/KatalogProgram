import type { Category, Json, Program } from '../src/types/models';
import type {
  Category as CategoryRow,
  Program as ProgramRow,
} from './generated/prisma/client';

/** Kolom `date` dibaca Prisma sebagai tengah malam UTC → ambil bagian tanggalnya saja. */
const isoDate = (d: Date | null): string | null => (d ? d.toISOString().slice(0, 10) : null);

/** Kolom jsonb dari Prisma sudah berupa nilai JSON hasil parse. */
const json = (v: unknown): Json => v as Json;

export function toCategoryDto(row: CategoryRow): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    sort_order: row.sort_order,
  };
}

export function toProgramDto(row: ProgramRow): Program {
  return {
    id: row.id,
    slug: row.slug,
    category_id: row.category_id,
    title: row.title,
    summary: row.summary,
    about: row.about,
    goals: row.goals,
    requirements: row.requirements,
    outputs: row.outputs,
    org: row.org,
    unit: row.unit,
    funding_source: row.funding_source,
    funding_detail: row.funding_detail,
    duration: row.duration,
    channel: row.channel,
    tkt_start: row.tkt_start,
    tkt_end: row.tkt_end,
    open_date: isoDate(row.open_date),
    close_date: isoDate(row.close_date),
    is_always_open: row.is_always_open,
    apply_url: row.apply_url,
    guide_url: row.guide_url,
    timeline: json(row.timeline),
    is_published: row.is_published,
    sort_order: row.sort_order,
    created_at: row.created_at.toISOString(),
    updated_at: row.updated_at.toISOString(),
    status_override: row.status_override,
    schemes: json(row.schemes),
  };
}

/** 'YYYY-MM-DD' → Date untuk kolom `date` (tengah malam UTC, tanpa geser zona). */
export const parseIsoDate = (v: string | null): Date | null =>
  v === null ? null : new Date(`${v}T00:00:00Z`);
