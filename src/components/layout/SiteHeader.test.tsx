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
    expect(
      screen.getAllByRole('link', { name: 'Peta Sebaran Riset (membuka tab baru)' })[0],
    ).toHaveAttribute('href', 'https://risbang.kemdiktisaintek.go.id/peta/index.html');
    expect(
      screen.getAllByRole('link', { name: 'Permasalahan (membuka tab baru)' })[0],
    ).toHaveAttribute('href', 'https://risbang.kemdiktisaintek.go.id/peta/permasalahan.html');
    expect(
      screen.getAllByRole('link', { name: 'Rumusan Masalah (membuka tab baru)' })[0],
    ).toHaveAttribute('href', 'https://risbang.kemdiktisaintek.go.id/rumusan-masalah.html');
    // Tautan eksternal dibuka di tab baru agar katalog tetap terbuka.
    const external = screen.getAllByRole('link', { name: /membuka tab baru/ });
    expect(external).toHaveLength(3); // drawer seluler tersembunyi saat tertutup
    for (const link of external) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
    const program = screen.getAllByRole('link', { name: 'Program' })[0];
    expect(program).not.toHaveAttribute('target');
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
