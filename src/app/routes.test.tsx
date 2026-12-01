import { render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { routes } from './routes';
import { ROUTER_FUTURE_FLAGS } from './routerFlags';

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
    expect(screen.getByRole('heading', { name: 'Program: bima-fundamental' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('rute admin tidak memakai layout publik', () => {
    renderAt('/admin/login');
    expect(screen.getByRole('heading', { name: 'Masuk Admin' })).toBeInTheDocument();
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
  });
});
