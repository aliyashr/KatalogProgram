import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL belum diisi. Lihat docs/deploy-server.md.')
    .refine((v) => v.startsWith('postgres'), 'DATABASE_URL harus berupa URL PostgreSQL.'),
  PORT: z.coerce.number().int().positive().default(3000),
  /** Folder penyimpanan file unggahan (Panduan PDF). Harus di luar folder build. */
  UPLOAD_DIR: z.string().min(1).default('./uploads'),
  /**
   * Origin situs publik, mis. https://katalog.example.go.id. Request yang mengubah data
   * wajib berasal dari origin ini (proteksi CSRF). Kosong = sama dengan Host request.
   */
  APP_ORIGIN: z.string().url().optional().or(z.literal('').transform(() => undefined)),
  /** Isi `1` bila aplikasi berada di belakang reverse proxy (Nginx) agar IP klien terbaca benar. */
  TRUST_PROXY: z
    .enum(['0', '1'])
    .default('0')
    .transform((v) => v === '1'),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `- ${i.path.join('.')}: ${i.message}`);
    throw new Error(`Konfigurasi environment tidak valid:\n${issues.join('\n')}`);
  }
  return parsed.data;
}
