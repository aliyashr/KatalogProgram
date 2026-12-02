export interface NavItem {
  label: string;
  /** Rute internal (pakai react-router) atau URL eksternal. */
  href: string;
  internal?: boolean;
  active?: boolean;
}

// Tiga menu pertama mengarah ke halaman lain di situs Risbang (dibuka di tab baru agar katalog tetap terbuka).
export const NAV_ITEMS: NavItem[] = [
  { label: 'Peta Sebaran Riset', href: 'https://risbang.kemdiktisaintek.go.id/peta/index.html' },
  { label: 'Permasalahan', href: 'https://risbang.kemdiktisaintek.go.id/peta/permasalahan.html' },
  { label: 'Rumusan Masalah', href: 'https://risbang.kemdiktisaintek.go.id/rumusan-masalah.html' },
  { label: 'Program', href: '/', internal: true, active: true },
];
