import { ApiError } from '../../lib/api';

export const FORBIDDEN_MESSAGE =
  'Ditolak oleh server: akun Anda tidak memiliki hak admin untuk mengubah data ini. Hubungi pengelola bila menurut Anda ini keliru.';

export const SESSION_EXPIRED_MESSAGE =
  'Sesi Anda sudah berakhir. Silakan keluar lalu masuk kembali.';

/** Pesan berbahasa Indonesia untuk error dari API admin atau jaringan. */
export function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return SESSION_EXPIRED_MESSAGE;
    if (error.status === 403) return FORBIDDEN_MESSAGE;
    if (error.status === 413) return 'Ukuran berkas melebihi batas yang diizinkan server.';
    // 400/404/429/5xx: pesan dari server sudah berbahasa Indonesia dan aman ditampilkan.
    return error.message;
  }
  if (error instanceof TypeError)
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda, lalu coba lagi.';
  return 'Terjadi kesalahan yang tidak terduga. Coba lagi beberapa saat lagi.';
}
