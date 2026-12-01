import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { SiteHeader } from './SiteHeader';

function renderHeader() {
  return render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <SiteHeader />
    </MemoryRouter>,
  );
}

describe('SiteHeader', () => {
  it('menampilkan menu navigasi dengan Program sebagai halaman aktif', () => {
    renderHeader();
    const nav = screen.getByRole('navigation', { name: 'Navigasi utama' });
    expect(nav).toHaveTextContent('Peta Sebaran Riset');
    expect(nav).toHaveTextContent('Permasalahan');
    expect(nav).toHaveTextContent('Rumusan Masalah');
    const program = screen.getAllByRole('link', { name: 'Program' })[0];
    expect(program).toHaveAttribute('aria-current', 'page');
  });

  it('membuka drawer lewat burger, lalu menutup dengan Esc dan mengembalikan fokus', async () => {
    const user = userEvent.setup();
    renderHeader();
    const burger = screen.getByRole('button', { name: 'Buka menu' });
    expect(burger).toHaveAttribute('aria-expanded', 'false');

    await user.click(burger);
    expect(burger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('navigation', { name: 'Navigasi utama (seluler)' })).toBeVisible();

    await user.keyboard('{Escape}');
    expect(burger).toHaveAttribute('aria-expanded', 'false');
    expect(burger).toHaveFocus();
  });
});
