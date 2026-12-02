import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { ROUTER_FUTURE_FLAGS } from '../../app/routerFlags';
import type { Category, Program } from '../../lib/supabase';
import { ProgramListPage } from './ProgramListPage';

const categories: Category[] = [
  { id: 1, slug: 'riset-hulu', name: 'Riset Hulu', description: null, sort_order: 1 },
  { id: 3, slug: 'pengabdian', name: 'Pengabdian', description: null, sort_order: 3 },
];

const base: Program = {
  id: 'p1',
  slug: 'bima-fundamental',
  title: 'BIMA Penelitian Fundamental',
  category_id: 1,
  summary: null,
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
  tkt_end: 3,
  open_date: null,
  close_date: null,
  is_always_open: true,
  status_override: null,
  apply_url: null,
  guide_url: null,
  timeline: [],
  schemes: [],
  is_published: true,
  sort_order: 0,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-03-12T20:00:00Z',
};

const programs: Program[] = [
  base,
  {
    ...base,
    id: 'p2',
    slug: 'pkm-desa',
    title: 'Pemberdayaan Desa',
    category_id: 3,
    tkt_start: null,
    tkt_end: null,
    is_published: false,
  },
];

const mocks = vi.hoisted(() => ({ deleteMutate: vi.fn() }));

vi.mock('../../features/programs/api', () => ({
  useCategories: () => ({ data: categories, isPending: false, isError: false }),
}));

vi.mock('../../features/admin/api', () => ({
  useAdminPrograms: () => ({
    data: programs,
    isPending: false,
    isError: false,
    isRefetching: false,
    refetch: vi.fn(),
  }),
  useDeleteProgram: () => ({ mutate: mocks.deleteMutate, isPending: false, isError: false }),
}));

function renderList(path = '/admin') {
  const router = createMemoryRouter([{ path: '/admin', element: <ProgramListPage /> }], {
    initialEntries: [path],
    future: ROUTER_FUTURE_FLAGS,
  });
  render(<RouterProvider router={router} future={{ v7_startTransition: true }} />);
  return router;
}

const rowTitles = () =>
  screen.getAllByRole('article').map((card) => within(card).getByRole('heading').textContent);

describe('ProgramListPage', () => {
  it('kartu menampilkan status, judul, kategori, dan tanggal diperbarui (tanpa TKT)', () => {
    renderList();
    const card = screen.getByRole('article', { name: 'BIMA Penelitian Fundamental' });
    expect(within(card).getByText('Dibuka')).toBeInTheDocument();
    expect(within(card).queryByText('/bima-fundamental')).not.toBeInTheDocument();
    expect(within(card).queryByRole('button', { name: /Duplikat/ })).not.toBeInTheDocument();
    expect(within(card).getByText('Riset Hulu')).toBeInTheDocument();
    expect(within(card).queryByText('TKT 1–3')).not.toBeInTheDocument();
    // 20:00 UTC = 13 Maret di Jakarta.
    expect(within(card).getByText('Diperbarui 13 Mar 2026')).toBeInTheDocument();
    expect(within(card).queryByText('Draf')).not.toBeInTheDocument();
  });

  it('menandai draf dan program lama yang belum punya TKT', () => {
    renderList();
    const card = screen.getByRole('article', { name: 'Pemberdayaan Desa' });
    expect(within(card).getByText('Draf')).toBeInTheDocument();
    expect(within(card).getByText('TKT belum diisi')).toBeInTheDocument();
  });

  it('filter kategori dan pencarian (disimpan di URL)', async () => {
    const user = userEvent.setup();
    const router = renderList();
    expect(rowTitles()).toEqual(['BIMA Penelitian Fundamental', 'Pemberdayaan Desa']);

    await user.selectOptions(screen.getByLabelText('Kategori'), '3');
    expect(rowTitles()).toEqual(['Pemberdayaan Desa']);
    expect(router.state.location.search).toBe('?kategori=3');

    await user.selectOptions(screen.getByLabelText('Kategori'), '');
    await user.type(screen.getByLabelText('Cari'), 'bima');
    expect(rowTitles()).toEqual(['BIMA Penelitian Fundamental']);
    expect(screen.getByText('1 dari 2 program')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Cari'));
    await user.type(screen.getByLabelText('Cari'), 'tidak ada');
    expect(screen.getByText('Tidak ada program yang cocok')).toBeInTheDocument();
  });

  it('hapus meminta konfirmasi; Batal tidak menghapus', async () => {
    const user = userEvent.setup();
    renderList();
    await user.click(screen.getByRole('button', { name: 'Hapus Pemberdayaan Desa' }));

    const dialog = screen.getByRole('dialog', { name: 'Hapus program?' });
    expect(dialog).toHaveTextContent('Pemberdayaan Desa');
    await user.click(within(dialog).getByRole('button', { name: 'Batal' }));
    expect(mocks.deleteMutate).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Hapus Pemberdayaan Desa' }));
    await user.click(screen.getByRole('button', { name: 'Hapus program' }));
    expect(mocks.deleteMutate).toHaveBeenCalledWith('p2', expect.anything());
  });
});
