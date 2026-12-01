/**
 * Error yang dilempar sendiri oleh lapisan data admin, mis. saat update/delete
 * tidak mengenai baris apa pun (RLS menolak secara diam-diam dengan 0 baris).
 */
export class AdminDataError extends Error {
  constructor(
    public readonly kind: 'no-rows',
    message: string,
  ) {
    super(message);
    this.name = 'AdminDataError';
  }
}

interface ErrorLike {
  code?: unknown;
  status?: unknown;
  statusCode?: unknown;
  message?: unknown;
}

function asErrorLike(error: unknown): ErrorLike {
  return error !== null && typeof error === 'object' ? (error as ErrorLike) : {};
}

export const FORBIDDEN_MESSAGE =
  'Ditolak oleh server: akun Anda tidak memiliki hak admin untuk mengubah data ini. Hubungi pengelola bila menurut Anda ini keliru.';

/** Pesan berbahasa Indonesia untuk error Supabase (PostgREST, Storage, Auth) atau jaringan. */
export function describeError(error: unknown): string {
  if (error instanceof AdminDataError) return error.message;

  const e = asErrorLike(error);
  const code = typeof e.code === 'string' ? e.code : '';
  const message = typeof e.message === 'string' ? e.message : '';
  const status = Number(e.statusCode ?? e.status);

  // 42501 = insufficient_privilege: "permission denied" atau "violates row-level security policy".
  if (code === '42501' || /row-level security|permission denied/i.test(message) || status === 403)
    return FORBIDDEN_MESSAGE;
  if (code === 'PGRST301' || code === 'PGRST303' || /jwt expired/i.test(message) || status === 401)
    return 'Sesi Anda sudah berakhir. Silakan keluar lalu masuk kembali.';
  if (code === '23505')
    return 'Alamat halaman program bentrok dengan program lain yang baru disimpan. Coba simpan sekali lagi.';
  if (code === '23514' || code === '22P02')
    return 'Data ditolak oleh database karena tidak memenuhi aturan (cek TKT dan tanggal).';
  if (code === '23503') return 'Kategori yang dipilih tidak ditemukan.';
  if (status === 413 || /exceeded the maximum allowed size/i.test(message))
    return 'Ukuran berkas melebihi batas yang diizinkan server.';
  if (error instanceof TypeError || /failed to fetch|network/i.test(message))
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda, lalu coba lagi.';
  return 'Terjadi kesalahan yang tidak terduga. Coba lagi beberapa saat lagi.';
}
