/** Permukaan kartu admin: garis tepi + bayangan tipis agar terpisah dari latar putih. */
export const adminCardClass = 'rounded-2xl border border-neutral-200 bg-white shadow-card';

export const labelClass = 'block text-sm font-medium text-navy-900';

export const inputClass =
  'mt-1.5 block w-full rounded-lg border border-neutral-500 bg-white px-3 py-2 text-sm text-navy-900 transition-colors placeholder:text-neutral-500 hover:border-navy-700 disabled:cursor-not-allowed disabled:bg-neutral-100 aria-[invalid=true]:border-danger';

export const hintClass = 'mt-1 text-xs text-neutral-500';

/** Tombol teks kecil untuk aksi baris (Naik, Turun, Hapus, Edit). */
export const smallButtonClass =
  'inline-flex min-h-9 items-center rounded-md px-2.5 text-sm font-medium text-navy-700 transition-colors hover:bg-neutral-100 hover:text-navy-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent';

/** Pesan galat di bawah field; `id` dihubungkan via `aria-describedby`. */
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm text-danger">
      {message}
    </p>
  );
}
