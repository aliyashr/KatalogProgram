import { hash, verify } from '@node-rs/argon2';

// Argon2id dengan parameter bawaan @node-rs/argon2 (m=19 MiB, t=2, p=1; rekomendasi OWASP).
export const hashPassword = (password: string): Promise<string> => hash(password);

export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
}

/** Hash pengganti saat email tidak terdaftar, agar waktu respons tidak membocorkan email mana yang ada. */
let dummyHash: Promise<string> | null = null;
export function getDummyHash(): Promise<string> {
  dummyHash ??= hash('dummy-password-for-timing');
  return dummyHash;
}

export const MIN_PASSWORD_LENGTH = 12;
