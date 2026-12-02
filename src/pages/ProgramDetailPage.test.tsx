import { render, screen, within } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { routes } from '../app/routes';
import { ROUTER_FUTURE_FLAGS } from '../app/routerFlags';
import type { Category, Program } from '../lib/supabase';

const category: Category = {
  id: 1,
  slug: 'riset-hulu',
  name: 'Riset Hulu',
  description: null,
  sort_order: 1,
};

const full: Program = {
  id: 'p1',
  slug: 'bima-fundamental',
  title: 'BIMA Penelitian Fundamental Reguler 2026',
  category_id: 1,
  summary: 'Ringkasan.',
  about: 'Tentang program fundamental.',
  goals: ['Tujuan satu'],
  requirements: ['Dosen tetap'],
  outputs: ['Publikasi ilmiah'],
  org: 'risbang',
  unit: 'DPPM',
  funding_source: 'APBN',
  funding_detail: null,
  duration: 'Kontrak 3 Tahun',
  channel: 'BIMA',
  tkt_start: 3,
  tkt_end: 6,
  open_date: '2000-01-01',
  close_date: '2099-12-31',
  is_always_open: false,
  status_override: null,
  apply_url: 'https://bima.example.go.id/',
  guide_url: null,
  timeline: [
    { label: 'Penutupan Pendaftaran', date: '2099-12-31' },
    { label: 'Pembukaan Pendaftaran', date: '2000-01-01' },
  ],
  is_published: true,
  sort_order: 0,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

const sparse: Program = {
  ...full,
  id: 'p2',
  slug: 'program-minim',
  title: 'Program Minim',
  about: null,
  summary: null,
  goals: [],
  requirements: [],
  outputs: ['Laporan akhir'],
  unit: null,
  duration: '  ',
  channel: null,
  tkt_start: 4,
  tkt_end: 4,
  timeline: [],
};

const programs = [full, sparse];

const ok = <T,>(data: T) => ({
  data,
  isPending: false,
  isError: false,
  isRefetching: false,
  refetch: vi.fn(),
});

vi.mock('../features/programs/api', () => ({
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
}

describe('ProgramDetailPage', () => {
  it('menampilkan judul, label & skala TKT, section, timeline, dan kartu info', () => {
    renderAt('/program/bima-fundamental');

    expect(screen.getByRole('heading', { level: 1, name: full.title })).toBeInTheDocument();
    expect(screen.getByText('TKT 3–6')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'TKT 3–6 pada skala TKT 1 sampai 9' }),
    ).toBeInTheDocument();

    for (const name of ['Tentang Program', 'Tujuan', 'Persyaratan', 'Keluaran', 'Timeline']) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    }

    const steps = screen.getAllByRole('listitem').filter((li) => li.closest('ol'));
    expect(steps.map((li) => li.textContent)).toEqual([
      expect.stringContaining('Pembukaan Pendaftaran'),
      expect.stringContaining('Penutupan Pendaftaran'),
    ]);
    expect(steps[0]).toHaveTextContent('(sudah berlangsung)');
    expect(steps[1]).toHaveTextContent('(akan datang)');

    const info = screen.getByRole('region', { name: 'Informasi program' });
    expect(within(info).getByText('DPPM')).toBeInTheDocument();
    expect(within(info).queryByText('Penyelenggara')).not.toBeInTheDocument();
    expect(within(info).getByText('Kontrak 3 Tahun')).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /Buat Pengajuan/ })).toHaveAttribute(
      'href',
      full.apply_url,
    );
  });

  it('kembali ke kategori asal', () => {
    renderAt('/program/bima-fundamental');
    expect(screen.getByRole('link', { name: 'Kembali ke Riset Hulu' })).toHaveAttribute(
      'href',
      '/kategori/riset-hulu',
    );
  });

  it('menyembunyikan section dan baris info yang kosong', () => {
    renderAt('/program/program-minim');

    expect(screen.getByText('TKT 4')).toBeInTheDocument();
    expect(screen.queryByText(/Lintas TKT/)).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Keluaran' })).toBeInTheDocument();
    for (const name of ['Tentang Program', 'Tujuan', 'Persyaratan', 'Timeline']) {
      expect(screen.queryByRole('heading', { name })).not.toBeInTheDocument();
    }

    const info = screen.getByRole('region', { name: 'Informasi program' });
    expect(within(info).queryByText('Unit pengelola')).not.toBeInTheDocument();
    expect(within(info).queryByText('Durasi')).not.toBeInTheDocument();
    expect(within(info).queryByText('Kanal usulan')).not.toBeInTheDocument();
    expect(within(info).getByText('Pendanaan')).toBeInTheDocument();
  });

  it('slug tidak ada atau tidak terbit → 404', () => {
    renderAt('/program/tidak-ada');
    expect(screen.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeInTheDocument();
  });
});
