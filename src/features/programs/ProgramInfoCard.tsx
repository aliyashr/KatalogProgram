import type { Program } from '../../lib/supabase';

/** Label tampilan penyelenggara (kolom `org` menyimpan kode). */
const ORG_LABEL: Record<string, string> = {
  risbang: 'Risbang',
  brin: 'BRIN',
};

type InfoProgram = Pick<
  Program,
  'org' | 'unit' | 'funding_source' | 'funding_detail' | 'duration' | 'channel'
>;

interface Row {
  term: string;
  value: string;
  detail?: string;
}

function clean(value: string | null): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function getInfoRows(p: InfoProgram): Row[] {
  const org = clean(p.org);
  const funding = clean(p.funding_source);
  const fundingDetail = clean(p.funding_detail);
  const rows: Row[] = [];
  const add = (term: string, value: string | null, detail?: string) => {
    if (value) rows.push({ term, value, detail });
  };

  add('Penyelenggara', org && (ORG_LABEL[org] ?? org));
  add('Unit Pengelola', clean(p.unit));
  add(
    'Sumber Pendanaan',
    funding ?? fundingDetail,
    funding && fundingDetail && fundingDetail !== funding ? fundingDetail : undefined,
  );
  add('Durasi', clean(p.duration));
  add('Kanal Pengajuan', clean(p.channel));
  return rows;
}

/** Kartu info ringkas di kolom kanan. Baris kosong disembunyikan; kartu tidak dirender bila semua kosong. */
export function ProgramInfoCard({
  program,
  className = '',
}: {
  program: InfoProgram;
  className?: string;
}) {
  const rows = getInfoRows(program);
  if (rows.length === 0) return null;

  return (
    <section
      aria-label="Informasi program"
      className={`rounded-2xl border border-neutral-200 bg-white p-6 sm:p-7 ${className}`}
    >
      <dl className="space-y-4">
        {rows.map((row) => (
          <div key={row.term}>
            <dt className="text-sm text-neutral-500 sm:text-base">{row.term}</dt>
            <dd className="mt-0.5 text-base font-semibold text-navy-900 sm:text-lg">{row.value}</dd>
            {row.detail && <dd className="mt-0.5 text-sm text-neutral-500">{row.detail}</dd>}
          </div>
        ))}
      </dl>
    </section>
  );
}
