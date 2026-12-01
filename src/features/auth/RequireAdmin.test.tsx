import { render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { ROUTER_FUTURE_FLAGS } from '../../app/routerFlags';
import { LoginPage } from '../../pages/admin/LoginPage';
import { RequireAdmin } from './RequireAdmin';

const auth = vi.hoisted(() => ({
  session: null as { user: { id: string; email: string } } | null,
  isAdmin: { data: undefined as boolean | undefined, isError: false },
  signOut: vi.fn(),
}));

vi.mock('./api', () => ({
  useSession: () => ({ session: auth.session, loading: false }),
  useIsAdmin: () => ({ ...auth.isAdmin, isFetching: false, refetch: vi.fn() }),
  useSignOut: () => auth.signOut,
  signIn: vi.fn(),
}));

function renderAdmin() {
  const router = createMemoryRouter(
    [
      { path: '/admin/login', element: <LoginPage /> },
      {
        path: '/admin',
        element: (
          <RequireAdmin>
            <h1>Dasbor rahasia</h1>
          </RequireAdmin>
        ),
      },
    ],
    { initialEntries: ['/admin'], future: ROUTER_FUTURE_FLAGS },
  );
  render(<RouterProvider router={router} future={{ v7_startTransition: true }} />);
  return router;
}

beforeEach(() => {
  auth.signOut.mockReset();
  auth.signOut.mockImplementation(async () => {
    auth.session = null;
  });
});

describe('RequireAdmin', () => {
  it('tanpa sesi → diarahkan ke halaman login', async () => {
    auth.session = null;
    auth.isAdmin = { data: undefined, isError: false };
    const router = renderAdmin();
    expect(await screen.findByRole('heading', { name: 'Masuk Admin' })).toBeInTheDocument();
    expect(router.state.location.state).toEqual({ from: '/admin' });
  });

  it('login tapi bukan admin → logout dan tampilkan pesan di halaman login', async () => {
    auth.session = { user: { id: 'u-biasa', email: 'biasa@contoh.id' } };
    auth.isAdmin = { data: false, isError: false };
    renderAdmin();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Akun tersebut tidak terdaftar sebagai admin',
    );
    expect(auth.signOut).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Dasbor rahasia')).not.toBeInTheDocument();
  });

  it('admin → konten ditampilkan', () => {
    auth.session = { user: { id: 'u-admin', email: 'admin@contoh.id' } };
    auth.isAdmin = { data: true, isError: false };
    renderAdmin();
    expect(screen.getByRole('heading', { name: 'Dasbor rahasia' })).toBeInTheDocument();
    expect(auth.signOut).not.toHaveBeenCalled();
  });

  it('gagal memeriksa keanggotaan → pesan error, bukan konten', () => {
    auth.session = { user: { id: 'u-admin', email: 'admin@contoh.id' } };
    auth.isAdmin = { data: undefined, isError: true };
    renderAdmin();
    expect(screen.getByRole('alert')).toHaveTextContent('Gagal memeriksa akses admin');
    expect(screen.queryByText('Dasbor rahasia')).not.toBeInTheDocument();
  });
});
