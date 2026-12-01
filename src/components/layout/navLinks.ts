export interface NavItem {
  label: string;
  /** Rute internal (pakai react-router) atau URL eksternal. */
  href: string;
  internal?: boolean;
  active?: boolean;
}

// TODO: isi URL tujuan untuk tiga menu pertama setelah halaman/situsnya tersedia.
export const NAV_ITEMS: NavItem[] = [
  { label: 'Peta Sebaran Riset', href: '#' },
  { label: 'Permasalahan', href: '#' },
  { label: 'Rumusan Masalah', href: '#' },
  { label: 'Program', href: '/', internal: true, active: true },
];
