import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { routes } from '../app/routes';
import { ROUTER_FUTURE_FLAGS } from '../app/routerFlags';
import type { Category, Program } from '../lib/supabase';

const category: Category = {
  id: 1,
  slug: 'riset-hulu',
  name: 'Riset Hulu',
  description: 'Riset fundamental.',
  sort_order: 1,
};

const program: Program = {
  id: 'p1',
  slug: 'program-a',
  title: 'Program A',
  category_id: 1,
  summary: 'Ringkasan program A.',
  about: null,
  goals: ['Tujuan satu', 'Tujuan dua'],
  requirements: ['Syarat satu', 'Syarat dua'],
  outputs: [],
  org: null,
  unit: null,
  funding_source: null,
  funding_detail: null,
  duration: null,
  channel: null,
  tkt_start: 1,
  tkt_end: 2,
  open_date: '2026-01-01',
  close_date: '2099-12-15',
  is_always_open: false,
  status_override: null,
  apply_url: null,
  guide_url: null,
  timeline: [],
  schemes: [],
  is_published: true,
  sort_order: 0,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

const ok = <T,>(data: T) => ({
  data,
  isPending: false,
  isError: false,
  isRefetching: false,
  refetch: vi.fn(),
});

const mockOpen = vi.fn(() => ok([{ category, programs: [program] }]));

vi.mock('../features/programs/api', () => ({
  useCategories: () => ok([category]),
  useProgramCountByCategory: () => ok({ 1: 4 }),
  useOpenPrograms: () => mockOpen(),
  useProgram: (slug: string) => ok(slug === program.slug ? program : null),
}));

function renderAt(path: string) {
  const router = createMemoryRouter(routes, {
    initialEntries: [path],
    future: ROUTER_FUTURE_FLAGS,
  });
  render(<RouterProvider router={router} future={{ v7_startTransition: true }} />);
  return router;
}

describe('HomePage', () => {
  beforeEach(() => mockOpen.mockImplementation(() => ok([{ category, programs: [program] }])));

  it('menampilkan judul, kartu kategori, dan tombol pendaftaran dengan jumlah program', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'PROGRAM PENDANAANRISET DAN PENGEMBANGAN',
    );
    const card = screen.getByRole('link', { name: /Riset Hulu/ });
    expect(card).toHaveAttribute('href', '/kategori/riset-hulu');
    expect(card).toHaveTextContent('4 program');
    expect(screen.getByRole('button', { name: /Pendaftaran sedang dibuka/ })).toHaveTextContent(
      '1 program',
    );
  });

  it('menampilkan penjelasan singkat TKT: tiga kelompok dan arti level 1–9', () => {
    renderAt('/');
    const section = screen.getByRole('region', { name: 'Apa itu TKT?' });
    for (const name of ['Riset Fundamental', 'Riset Terapan', 'Pengembangan Produk']) {
      expect(within(section).getByRole('heading', { name })).toBeInTheDocument();
    }
    expect(within(section).getAllByRole('listitem')).toHaveLength(9);
    expect(section).toHaveTextContent('Prinsip dasar teknologi diteliti dan dilaporkan');
  });

  it('popup pendaftaran langsung berisi kartu ringkasan program, lalu tutup', async () => {
    const user = userEvent.setup();
    const router = renderAt('/');

    await user.click(screen.getByRole('button', { name: /Pendaftaran sedang dibuka/ }));
    const list = screen.getByRole('dialog', { name: 'Pendaftaran sedang dibuka' });
    expect(router.state.location.search).toBe('?daftar=dibuka');

    const card = within(list).getByRole('article', { name: 'Program A' });
    expect(card).toHaveTextContent('Riset Hulu');
    expect(card).toHaveTextContent('Dibuka s.d. 15 Desember 2099');
    expect(card).toHaveTextContent('Ringkasan program A.');
    expect(card).toHaveTextContent('TKT 1–2');
    expect(within(card).getByText('Syarat satu')).toBeInTheDocument();
    expect(within(card).queryByText('Tujuan satu')).not.toBeInTheDocument();
    expect(within(card).getByRole('link', { name: 'Detail Program A' })).toHaveAttribute(
      'href',
      '/program/program-a',
    );
    // apply_url kosong → tombol Daftar nonaktif.
    expect(within(card).getByRole('button', { name: 'Daftar' })).toBeDisabled();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(router.state.location.search).toBe('');
  });

  it('detail dari popup pendaftaran → Kembali membuka lagi popup itu, bukan halaman kategori', async () => {
    const user = userEvent.setup();
    const router = renderAt('/');
    await user.click(screen.getByRole('button', { name: /Pendaftaran sedang dibuka/ }));
    const list = screen.getByRole('dialog', { name: 'Pendaftaran sedang dibuka' });
    await user.click(within(list).getByRole('link', { name: 'Detail Program A' }));

    expect(router.state.location.pathname).toBe('/program/program-a');
    expect(screen.getByRole('heading', { level: 1, name: 'Program A' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Kembali ke Riset Hulu/ })).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Kembali ke daftar pendaftaran yang sedang dibuka' }),
    );
    expect(router.state.location.pathname).toBe('/');
    expect(router.state.location.search).toBe('?daftar=dibuka');
    expect(screen.getByRole('dialog', { name: 'Pendaftaran sedang dibuka' })).toBeInTheDocument();

    // Menutup popup setelah kembali tetap mengarah ke beranda bersih.
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
    expect(router.state.location.search).toBe('');
  });

  it('tombol Back browser menutup modal', async () => {
    const user = userEvent.setup();
    const router = renderAt('/');
    await user.click(screen.getByRole('button', { name: /Pendaftaran sedang dibuka/ }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await act(() => router.navigate(-1));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(router.state.location.search).toBe('');
  });

  it('link langsung ke program (tanpa riwayat) bisa ditutup', async () => {
    const user = userEvent.setup();
    const router = renderAt('/?program=program-a');
    const detail = screen.getByRole('dialog', { name: 'Program A' });
    expect(
      within(detail).queryByRole('button', { name: 'Kembali ke daftar' }),
    ).not.toBeInTheDocument();

    await user.click(within(detail).getByRole('button', { name: 'Tutup' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(router.state.location.search).toBe('');
  });

  it('empty state bila tidak ada program dibuka', async () => {
    mockOpen.mockImplementation(() => ok([]));
    renderAt('/?daftar=dibuka');
    expect(screen.getByText('Belum ada pendaftaran yang dibuka')).toBeInTheDocument();
  });
});
