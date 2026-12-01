import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { ROUTER_FUTURE_FLAGS } from '../../app/routerFlags';
import { FORBIDDEN_MESSAGE } from '../../features/admin/errors';
import type { Category, Program } from '../../lib/supabase';
import { ProgramFormPage } from './ProgramFormPage';

const categories: Category[] = [
  { id: 1, slug: 'riset-hulu', name: 'Riset Hulu', description: null, sort_order: 1 },
  { id: 2, slug: 'riset-hilir', name: 'Riset Hilir', description: null, sort_order: 2 },
];

const mocks = vi.hoisted(() => ({ mutateAsync: vi.fn() }));

const ok = <T,>(data: T) => ({ data, isPending: false, isError: false, refetch: vi.fn() });

vi.mock('../../features/programs/api', () => ({
  useCategories: () => ok(categories),
  useProgram: () => ({ data: undefined, isPending: true, isError: false, refetch: vi.fn() }),
}));

vi.mock('../../features/admin/api', () => ({
  GUIDE_MAX_BYTES: 10 * 1024 * 1024,
  useAdminProgram: () => ({ data: undefined, isPending: true, isError: false, refetch: vi.fn() }),
  useSaveProgram: () => ({ mutateAsync: mocks.mutateAsync }),
  useUploadGuide: () => ({
    mutate: vi.fn(),
    reset: vi.fn(),
    isPending: false,
    isError: false,
    isSuccess: false,
  }),
}));

function renderNew() {
  const router = createMemoryRouter(
    [
      { path: '/admin/program/baru', element: <ProgramFormPage /> },
      { path: '/admin/program/:id', element: <p>Halaman edit</p> },
      { path: '/admin', element: <p>Daftar</p> },
    ],
    { initialEntries: ['/admin/program/baru'], future: ROUTER_FUTURE_FLAGS },
  );
  render(<RouterProvider router={router} future={{ v7_startTransition: true }} />);
  return router;
}

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Judul program'), 'Riset Dasar 2026');
  await user.selectOptions(screen.getByLabelText('Kategori'), '1');
  await user.selectOptions(screen.getByLabelText('TKT awal'), '2');
  await user.selectOptions(screen.getByLabelText('TKT akhir'), '5');
}

beforeEach(() => {
  mocks.mutateAsync.mockReset();
});

describe('ProgramFormPage (buat baru)', () => {
  it('tidak ada field slug; slug dibuat otomatis saat disimpan', () => {
    renderNew();
    expect(screen.queryByLabelText('Slug')).not.toBeInTheDocument();
  });

  it('tidak bisa disimpan bila TKT awal > TKT akhir', async () => {
    const user = userEvent.setup();
    renderNew();
    await fillValid(user);
    await user.selectOptions(screen.getByLabelText('TKT awal'), '7');
    await user.click(screen.getByRole('button', { name: 'Simpan' }));

    expect(
      await screen.findByText('TKT akhir tidak boleh lebih kecil dari TKT awal.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('TKT akhir')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Periksa isian yang ditandai');
    expect(mocks.mutateAsync).not.toHaveBeenCalled();
  });

  it('tidak bisa disimpan bila tanggal tutup sebelum tanggal buka', async () => {
    const user = userEvent.setup();
    renderNew();
    await fillValid(user);
    await user.type(screen.getByLabelText('Tanggal buka'), '2026-05-10');
    await user.type(screen.getByLabelText('Tanggal tutup'), '2026-05-01');
    await user.click(screen.getByRole('button', { name: 'Simpan' }));

    expect(
      await screen.findByText('Tanggal tutup tidak boleh sebelum tanggal buka.'),
    ).toBeInTheDocument();
    expect(mocks.mutateAsync).not.toHaveBeenCalled();
  });

  it('pratinjau status dan TKT mengikuti isian', async () => {
    const user = userEvent.setup();
    renderNew();
    await fillValid(user);
    expect(screen.getByText('TKT 2–5')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'TKT 2–5 pada skala TKT 1 sampai 9' }),
    ).toBeInTheDocument();

    await user.click(screen.getByLabelText(/Dibuka sepanjang tahun/));
    expect(screen.queryByLabelText('Tanggal buka')).not.toBeInTheDocument();
    expect(screen.getAllByText('Dibuka sepanjang tahun').length).toBeGreaterThan(0);
    expect(screen.queryByLabelText(/Lintas TKT/)).not.toBeInTheDocument();
  });

  it('menyimpan payload yang sudah dibersihkan lalu pindah ke halaman edit', async () => {
    const user = userEvent.setup();
    mocks.mutateAsync.mockImplementation(
      async ({ payload }: { payload: Omit<Program, 'id' | 'created_at' | 'updated_at'> }) => ({
        ...payload,
        slug: 'riset-dasar-2026',
        id: 'baru-1',
        created_at: '',
        updated_at: '',
      }),
    );
    const router = renderNew();
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: '+ Tambah tujuan' }));
    await user.type(screen.getByLabelText('Tujuan 1'), 'Menghasilkan publikasi');
    await user.click(screen.getByRole('button', { name: '+ Tambah tujuan' }));
    await user.click(screen.getByRole('button', { name: 'Simpan' }));

    expect(mocks.mutateAsync).toHaveBeenCalledTimes(1);
    expect(mocks.mutateAsync.mock.calls[0]?.[0]).toMatchObject({
      id: undefined,
      payload: {
        title: 'Riset Dasar 2026',
        category_id: 1,
        tkt_start: 2,
        tkt_end: 5,
        goals: ['Menghasilkan publikasi'],
        is_published: false,
      },
    });
    expect(await screen.findByText('Halaman edit')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/admin/program/baru-1');
  });

  it('penolakan RLS ditampilkan sebagai pesan yang jelas', async () => {
    const user = userEvent.setup();
    mocks.mutateAsync.mockRejectedValue({
      code: '42501',
      message: 'new row violates row-level security policy for table "programs"',
    });
    renderNew();
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: 'Simpan' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(FORBIDDEN_MESSAGE);
    expect(screen.getByRole('button', { name: 'Simpan' })).toBeEnabled();
  });

  it('Pratinjau membuka popup lalu halaman detail dengan data form', async () => {
    const user = userEvent.setup();
    renderNew();
    await fillValid(user);
    await user.type(screen.getByLabelText('Ringkasan'), 'Ringkasan uji.');
    await user.click(screen.getByRole('button', { name: 'Pratinjau' }));

    const popup = screen.getByRole('dialog', { name: 'Riset Dasar 2026' });
    expect(within(popup).getByText('Ringkasan uji.')).toBeInTheDocument();
    expect(within(popup).queryByRole('link', { name: 'Detail' })).not.toBeInTheDocument();

    await user.click(within(popup).getByRole('button', { name: 'Detail' }));
    const detail = screen.getByRole('dialog', { name: 'Pratinjau halaman detail' });
    expect(
      within(detail).getByRole('heading', { level: 1, name: 'Riset Dasar 2026' }),
    ).toBeInTheDocument();
    expect(within(detail).queryByRole('link', { name: /Kembali ke/ })).not.toBeInTheDocument();

    await user.click(within(detail).getByRole('button', { name: 'Tutup pratinjau' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
