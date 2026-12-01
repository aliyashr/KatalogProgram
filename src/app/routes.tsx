import { Navigate, type RouteObject } from 'react-router-dom';
import { PublicLayout } from '../components/layout/PublicLayout';
import { HomePage } from '../pages/HomePage';
import { CategoryPage } from '../pages/CategoryPage';
import { ProgramDetailPage } from '../pages/ProgramDetailPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { AdminLayout } from '../components/layout/AdminLayout';
import { RequireAdmin } from '../features/auth/RequireAdmin';
import { LoginPage } from '../pages/admin/LoginPage';
import { ProgramFormPage } from '../pages/admin/ProgramFormPage';
import { ProgramListPage } from '../pages/admin/ProgramListPage';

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
  { path: 'admin/login', element: <LoginPage /> },
  {
    path: 'admin',
    element: (
      <RequireAdmin>
        <AdminLayout />
      </RequireAdmin>
    ),
    children: [
      { index: true, element: <ProgramListPage /> },
      { path: 'program/baru', element: <ProgramFormPage /> },
      { path: 'program/:id', element: <ProgramFormPage /> },
      { path: '*', element: <Navigate to="/admin" replace /> },
    ],
  },
];
