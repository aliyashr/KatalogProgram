// Data awal: 4 kategori tetap. Aman dijalankan ulang (upsert berdasarkan id).
// Program tidak di-seed: data program dipindah dari Supabase lewat `npm run import:supabase`
// atau diisi lewat halaman admin.
import 'dotenv/config';
import { createDb } from '../server/db.ts';
import { loadEnv } from '../server/env.ts';

export const CATEGORIES = [
  {
    id: 1,
    slug: 'riset-hulu',
    name: 'Riset Hulu',
    description:
      'Program yang berfokus pada riset fundamental dan pengembangan pengetahuan dasar.',
    sort_order: 1,
  },
  {
    id: 2,
    slug: 'riset-hilir',
    name: 'Riset Hilir',
    description:
      'Program yang berfokus pada riset terapan, pengembangan prototipe, hilirisasi, dan pemanfaatan hasil riset.',
    sort_order: 2,
  },
  {
    id: 3,
    slug: 'pengabdian',
    name: 'Pengabdian kepada Masyarakat',
    description:
      'Program yang berfokus pada penerapan hasil riset dan kontribusi kepada masyarakat.',
    sort_order: 3,
  },
  {
    id: 4,
    slug: 'talenta-riset',
    name: 'Talenta Riset',
    description:
      'Program yang berfokus pada pengembangan kapasitas, kompetensi, dan ekosistem talenta riset.',
    sort_order: 4,
  },
] as const;

async function main(): Promise<void> {
  const db = createDb(loadEnv().DATABASE_URL);
  try {
    for (const c of CATEGORIES) {
      await db.category.upsert({ where: { id: c.id }, create: c, update: c });
    }
    console.log(`Seed selesai: ${CATEGORIES.length} kategori.`);
  } finally {
    await db.$disconnect();
  }
}

await main();
