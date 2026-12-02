export type ButtonVariant = 'primary' | 'secondary' | 'accent';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold transition-[background-color,border-color,color,filter,transform] active:scale-[0.98] disabled:active:scale-100 disabled:cursor-not-allowed disabled:opacity-60';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-navy-900 text-white hover:bg-navy-700',
  secondary: 'border border-navy-900/20 bg-white text-navy-900 hover:bg-navy-900/5',
  // Gold untuk aksi utama yang perlu menonjol (teks selalu navy).
  accent: 'bg-gold text-navy-900 hover:brightness-95',
};

/** Kelas tombol — dipakai juga untuk `<Link>`/`<a>` yang tampil seperti tombol. */
export function buttonClass(variant: ButtonVariant = 'primary', className = ''): string {
  return `${base} ${variants[variant]} ${className}`;
}
