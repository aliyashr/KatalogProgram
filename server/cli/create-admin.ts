// Membuat atau mengganti kata sandi akun admin.
//   npm run admin:create -- admin@instansi.go.id
// Kata sandi diketik di prompt (tidak ditampilkan, tidak lewat argumen agar tidak tercatat di
// riwayat shell). Untuk otomatisasi, kata sandi bisa dikirim lewat stdin:
//   printf '%s\n' "$PASS" | npm run admin:create -- admin@instansi.go.id
// Hapus admin:  npm run admin:create -- --delete admin@instansi.go.id
import 'dotenv/config';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { z } from 'zod';
import { MIN_PASSWORD_LENGTH, hashPassword } from '../auth/password';
import { createDb } from '../db';
import { loadEnv } from '../env';

/** Baca satu baris dari stdin; bila terminal, ketikan tidak ditampilkan. */
function readSecret(prompt: string): Promise<string> {
  const tty = process.stdin.isTTY === true;
  let muted = false;
  const output = new Writable({
    write(chunk: Buffer, _enc, cb) {
      if (!muted) process.stdout.write(chunk);
      cb();
    },
  });
  const rl = createInterface({ input: process.stdin, output, terminal: tty });
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      rl.close();
      if (tty) process.stdout.write('\n');
      resolve(answer);
    });
    muted = tty;
  });
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const remove = args.includes('--delete');
  const emailArg = args.find((a) => !a.startsWith('--'));
  const email = z.string().trim().toLowerCase().email().safeParse(emailArg);
  if (!email.success) {
    console.error('Pemakaian: npm run admin:create -- [--delete] <email>');
    process.exitCode = 1;
    return;
  }

  const db = createDb(loadEnv().DATABASE_URL);
  try {
    if (remove) {
      const { count } = await db.admin.deleteMany({ where: { email: email.data } });
      console.log(count ? `Admin ${email.data} dihapus.` : `Admin ${email.data} tidak ditemukan.`);
      return;
    }

    const password = await readSecret('Kata sandi baru: ');
    if (password.length < MIN_PASSWORD_LENGTH) {
      console.error(`Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter.`);
      process.exitCode = 1;
      return;
    }
    if (process.stdin.isTTY) {
      const again = await readSecret('Ulangi kata sandi: ');
      if (again !== password) {
        console.error('Kata sandi tidak sama.');
        process.exitCode = 1;
        return;
      }
    }

    const password_hash = await hashPassword(password);
    const existing = await db.admin.findUnique({ where: { email: email.data } });
    if (existing) {
      // Ganti kata sandi sekaligus keluarkan semua sesi lama akun ini.
      await db.$transaction([
        db.admin.update({ where: { id: existing.id }, data: { password_hash } }),
        db.session.deleteMany({ where: { admin_id: existing.id } }),
      ]);
      console.log(`Kata sandi admin ${email.data} diperbarui; sesi lama dikeluarkan.`);
    } else {
      await db.admin.create({ data: { email: email.data, password_hash } });
      console.log(`Admin ${email.data} dibuat.`);
    }
  } finally {
    await db.$disconnect();
  }
}

await main();
