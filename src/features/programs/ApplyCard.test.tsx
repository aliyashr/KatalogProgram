import { render, screen } from '@testing-library/react';
import { ApplyCard } from './ApplyCard';

const TODAY = '2026-12-01';

const base = {
  open_date: '2026-11-15',
  close_date: '2026-12-31',
  is_always_open: false,
  apply_url: 'https://bima.example.go.id/',
  guide_url: null,
};

describe('ApplyCard', () => {
  it('Dibuka → tautan gold "Ajukan Proposal" ke apply_url di tab baru + status di kartu Jadwal', () => {
    render(<ApplyCard program={base} today={TODAY} />);

    const link = screen.getByRole('link', { name: /Ajukan Proposal/ });
    expect(link).toHaveAttribute('href', base.apply_url);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveClass('bg-gold', 'text-navy-900');
    expect(screen.getByText('Pendaftaran dibuka')).toBeInTheDocument();
    // Satu-satunya tombol nonaktif adalah panduan (guide_url kosong), bukan aksi pengajuan.
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual([
      'Panduan belum tersedia',
    ]);
    expect(screen.getByTestId('apply-period')).toHaveTextContent(
      '15 November 2026 – 31 Desember 2026',
    );
  });

  it('Dibuka sepanjang tahun → tautan aktif dan periode "Sepanjang tahun"', () => {
    render(
      <ApplyCard
        program={{ ...base, open_date: null, close_date: null, is_always_open: true }}
        today={TODAY}
      />,
    );
    expect(screen.getByRole('link', { name: /Ajukan Proposal/ })).toBeInTheDocument();
    expect(screen.getByTestId('apply-period')).toHaveTextContent('Sepanjang tahun');
  });

  it('Akan Dibuka dengan tanggal → tombol nonaktif "Pendaftaran dibuka <tanggal>"', () => {
    render(
      <ApplyCard
        program={{ ...base, open_date: '2026-12-15', close_date: '2027-01-01' }}
        today={TODAY}
      />,
    );
    expect(
      screen.getByRole('button', { name: 'Pendaftaran dibuka 15 Desember 2026' }),
    ).toBeDisabled();
    expect(screen.queryByRole('link', { name: /Ajukan Proposal/ })).not.toBeInTheDocument();
  });

  it('Akan Dibuka tanpa tanggal → tombol nonaktif "Jadwal segera diumumkan"', () => {
    render(<ApplyCard program={{ ...base, open_date: null, close_date: null }} today={TODAY} />);
    expect(screen.getByRole('button', { name: 'Jadwal segera diumumkan' })).toBeDisabled();
    expect(screen.getByTestId('apply-period')).toHaveTextContent('Belum diumumkan');
  });

  it('Ditutup → tombol nonaktif "Pendaftaran ditutup"', () => {
    render(
      <ApplyCard
        program={{ ...base, open_date: '2026-10-01', close_date: '2026-11-30' }}
        today={TODAY}
      />,
    );
    expect(screen.getByRole('button', { name: 'Pendaftaran ditutup' })).toBeDisabled();
    expect(screen.queryByRole('link', { name: /Ajukan Proposal/ })).not.toBeInTheDocument();
  });

  it('Dibuka tanpa apply_url → tidak merender tautan kosong', () => {
    render(<ApplyCard program={{ ...base, apply_url: null }} today={TODAY} />);
    expect(screen.getByRole('button', { name: 'Tautan pengajuan belum tersedia' })).toBeDisabled();
  });

  it('"Unduh Panduan" aktif bila guide_url ada, nonaktif "Panduan belum tersedia" bila tidak', () => {
    const { rerender } = render(<ApplyCard program={base} today={TODAY} />);
    expect(screen.queryByRole('link', { name: /Unduh Panduan/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Panduan belum tersedia' })).toBeDisabled();

    rerender(
      <ApplyCard
        program={{ ...base, guide_url: 'https://contoh.go.id/panduan.pdf' }}
        today={TODAY}
      />,
    );
    const guide = screen.getByRole('link', { name: /Unduh Panduan/ });
    expect(guide).toHaveAttribute('href', 'https://contoh.go.id/panduan.pdf');
    expect(guide).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('"Unduh Panduan" tetap tersedia saat pendaftaran ditutup', () => {
    render(
      <ApplyCard
        program={{
          ...base,
          open_date: '2026-10-01',
          close_date: '2026-11-30',
          guide_url: 'https://contoh.go.id/panduan.pdf',
        }}
        today={TODAY}
      />,
    );
    expect(screen.getByRole('link', { name: /Unduh Panduan/ })).toBeInTheDocument();
  });
});
