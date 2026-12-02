import { Navigate, type RouteObject } from 'react-router-dom';
import { PublicLayout } from '../components/layout/PublicLayout';
import { CategoryPage } from '../pages/CategoryPage';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ProgramDetailPage } from '../pages/ProgramDetailPage';
import { ProgramScopePage } from '../pages/ProgramScopePage';

/** Semua halaman admin dimuat sebagai satu chunk terpisah, hanya saat rute admin dibuka. */
const loadAdmin = () => import('../pages/admin');

/** Tampil sesaat saat chunk admin diunduh pada kunjungan pertama langsung ke URL admin. */
const adminLoading = (
  <p role="status" className="p-8 text-sm text-neutral-500">
    Memuat…
  </p>
);

export const routes: RouteObject[] = [
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'kategori/:slug', element: <CategoryPage /> },
      { path: 'program/:slug', element: <ProgramDetailPage /> },
      { path: 'program/:slug/:scope', element: <ProgramScopePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: 'admin/login',
    hydrateFallbackElement: adminLoading,
    lazy: async () => ({ Component: (await loadAdmin()).LoginPage }),
  },
  {
    path: 'admin',
    hydrateFallbackElement: adminLoading,
    lazy: async () => ({ Component: (await loadAdmin()).AdminShell }),
    children: [
      { index: true, lazy: async () => ({ Component: (await loadAdmin()).ProgramListPage }) },
      {
        path: 'program/baru',
        lazy: async () => ({ Component: (await loadAdmin()).ProgramFormPage }),
      },
      {
        path: 'program/:id',
        lazy: async () => ({ Component: (await loadAdmin()).ProgramFormPage }),
      },
      { path: '*', element: <Navigate to="/admin" replace /> },
    ],
  },
];
