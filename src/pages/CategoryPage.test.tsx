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
  description: 'Riset fundamental dan pengetahuan dasar.',
  sort_order: 1,
};

const base: Program = {
  id: 'p1',
  slug: 'penelitian-reguler',
  title: 'Penelitian Reguler BIMA',
  category_id: 1,
  summary: 'Ringkasan.',
  about: null,
  goals: [],
  requirements: [],
  outputs: [],
  org: null,
  unit: null,
  funding_source: null,
  funding_detail: null,
  duration: null,
  channel: null,
  tkt_start: 1,
  tkt_end: 4,
  open_date: '2000-01-01',
  close_date: '2099-12-31',
  is_always_open: false,
  status_override: null,
  apply_url: null,
  guide_url: null,
  timeline: [],
  schemes: [],
  is_published: true,
  sort_order: 1,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

const programs: Program[] = [
  base,
  {
    ...base,
    id: 'p2',
    slug: 'riset-berkelanjutan',
    title: 'Riset Berkelanjutan',
    open_date: '2099-01-15',
    close_date: '2099-03-01',
    tkt_start: 7,
    tkt_end: 9,
  },
  {
    ...base,
    id: 'p3',
    slug: 'pui-pt',
    title: 'PUI-PT',
    open_date: '2000-01-01',
    close_date: '2000-02-01',
  },
];

const ok = <T,>(data: T) => ({
  data,
  isPending: false,
  isError: false,
  isSuccess: true,
  isRefetching: false,
  refetch: vi.fn(),
});

vi.mock('../features/programs/api', () => ({
  useCategory: (slug: string) => ok(slug === category.slug ? category : null),
  useProgramsByCategory: (slug: string) => ok(slug === category.slug ? programs : []),
  useCategories: () => ok([category]),
  useProgramCountByCategory: () => ok({}),
  useOpenPrograms: () => ok([]),
  useProgram: (slug: string) => ok(programs.find((p) => p.slug === slug) ?? null),
}));

function renderAt(path: string) {
  const router = createMemoryRouter(routes, {
    initialEntries: [path],
    future: ROUTER_FUTURE_FLAGS,
  });
  render(<RouterProvider router={router} future={{ v7_startTransition: true }} />);
  return router;
}

describe('CategoryPage', () => {
  it('menampilkan judul, header peta TKT, dan kartu mobile per program dengan status & TKT', () => {
    renderAt('/kategori/riset-hulu');

    expect(screen.getByRole('heading', { level: 1, name: 'Riset Hulu' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Kembali ke beranda' })).toHaveAttribute('href', '/');
    expect(
      screen.getByRole('heading', {
        name: 'Pemetaan Eligibilitas Tingkat Kesiapterapan Teknologi (TKT)',
      }),
    ).toBeInTheDocument();

    const rows = within(screen.getByRole('list', { name: 'Daftar program' })).getAllByRole('link');
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveAccessibleName(
      /Penelitian Reguler BIMA.*TKT entry 1 · TKT target 4.*Dibuka s\.d\. 31 Desember 2099/,
    );
    expect(rows[1]).toHaveAccessibleName(
      /Riset Berkelanjutan.*TKT entry 7 · TKT target 9.*Akan dibuka 15 Januari 2099/,
    );
    expect(rows[2]).toHaveAccessibleName(/PUI-PT.*Ditutup/);
    expect(rows[0]).toHaveAttribute('href', '/program/penelitian-reguler');
  });

  it('tabel desktop: header kelompok & 1–9, satu baris per program, sel dalam rentang = Ya', () => {
    renderAt('/kategori/riset-hulu');
    const table = screen.getByRole('table');
    for (const label of ['Riset Fundamental', 'Riset Terapan', 'Pengembangan Produk']) {
      expect(
        within(table).getByRole('columnheader', { name: new RegExp(`^${label}`) }),
      ).toBeInTheDocument();
    }
    expect(within(table).getByRole('columnheader', { name: 'Program' })).toBeInTheDocument();

    const row = within(table).getByRole('row', { name: /Penelitian Reguler BIMA/ });
    expect(row).not.toHaveTextContent('TKT 1–4');
    const cells = within(row).getAllByRole('cell');
    expect(cells.map((c) => c.textContent)).toEqual(
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
        if (n === 1) return 'EntryTKT 1: Ya (TKT entry)';
        if (n === 4) return 'TargetTKT 4: Ya (TKT target)';
        return `TKT ${n}: ${n <= 4 ? 'Ya' : 'Tidak'}`;
      }),
    );
  });

  it('klik judul atau sel baris langsung ke halaman detail (tanpa popup); Back kembali ke kategori', async () => {
    const user = userEvent.setup();
    const router = renderAt('/kategori/riset-hulu');
    const table = screen.getByRole('table');
    expect(within(table).getByRole('link', { name: 'Penelitian Reguler BIMA' })).toHaveAttribute(
      'href',
      '/program/penelitian-reguler',
    );

    const scrollTo = vi.spyOn(window, 'scrollTo');
    const row = within(table).getByRole('row', { name: /Penelitian Reguler BIMA/ });
    await user.click(within(row).getAllByRole('cell')[0]!);
    expect(router.state.location.pathname).toBe('/program/penelitian-reguler');
    // Halaman baru selalu mulai dari atas.
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Penelitian Reguler BIMA' }),
    ).toBeInTheDocument();

    await act(() => router.navigate(-1));
    expect(router.state.location.pathname).toBe('/kategori/riset-hulu');
  });

  it('kategori tidak dikenal → 404', () => {
    renderAt('/kategori/tidak-ada');
    expect(screen.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeInTheDocument();
  });
});
