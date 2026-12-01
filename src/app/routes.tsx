import type { RouteObject } from 'react-router-dom';
import { PublicLayout } from '../components/layout/PublicLayout';
import { HomePage } from '../pages/HomePage';
import { CategoryPage } from '../pages/CategoryPage';
import { ProgramDetailPage } from '../pages/ProgramDetailPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';
import { AdminPage } from '../pages/admin/AdminPage';

export const routes: RouteObject[] = [
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'kategori/:slug', element: <CategoryPage /> },
      { path: 'program/:slug', element: <ProgramDetailPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  { path: 'admin/login', element: <AdminLoginPage /> },
  { path: 'admin/*', element: <AdminPage /> },
];
