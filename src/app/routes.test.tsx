import { render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { routes } from './routes';
import { ROUTER_FUTURE_FLAGS } from './routerFlags';

// Tanpa data: rute program menampilkan state memuat, tidak menyentuh Supabase.
vi.mock('../features/programs/api', () => {
  const pending = { data: undefined, isPending: true, isError: false, refetch: vi.fn() };
  return { useProgram: () => pending, useCategories: () => pending };
});

// Tanpa sesi login.
vi.mock('../features/auth/api', () => ({
  useSession: () => ({ session: null, loading: false }),
  useIsAdmin: () => ({ data: undefined, isError: false }),
  useSignOut: () => vi.fn(),
  signIn: vi.fn(),
}));

function renderAt(path: string) {
  const router = createMemoryRouter(routes, {
    initialEntries: [path],
    future: ROUTER_FUTURE_FLAGS,
  });
  return render(<RouterProvider router={router} future={{ v7_startTransition: true }} />);
}

describe('routes', () => {
  it('menampilkan halaman 404 untuk rute tak dikenal', () => {
    renderAt('/tidak-ada');
    expect(screen.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('merender rute program dengan layout publik', () => {
    renderAt('/program/bima-fundamental');
    expect(screen.getByRole('status', { name: 'Memuat program' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('rute admin (lazy) tidak memakai layout publik', async () => {
    renderAt('/admin/login');
    expect(
      await screen.findByRole('heading', { name: 'Masuk Admin' }, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
  });

  it.each(['/admin', '/admin/program/baru', '/admin/program/abc'])(
    '%s tanpa sesi → halaman login',
    async (path) => {
      renderAt(path);
      expect(
        await screen.findByRole('heading', { name: 'Masuk Admin' }, { timeout: 5000 }),
      ).toBeInTheDocument();
    },
  );
});
