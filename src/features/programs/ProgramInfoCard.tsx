import type { ReactNode } from 'react';
import type { Program } from '../../lib/supabase';
import { BuildingIcon, ChannelIcon, ClockIcon, FundingIcon } from './infoIcons';

type InfoProgram = Pick<
  Program,
  'unit' | 'funding_source' | 'funding_detail' | 'duration' | 'channel'
>;

interface Row {
  icon: ReactNode;
  term: string;
  value: string;
  detail?: string;
}

function clean(value: string | null): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function getInfoRows(p: InfoProgram): Row[] {
  const funding = clean(p.funding_source);
  const fundingDetail = clean(p.funding_detail);
  const rows: Row[] = [];
  const add = (icon: ReactNode, term: string, value: string | null, detail?: string) => {
    if (value) rows.push({ icon, term, value, detail });
  };

  add(<BuildingIcon />, 'Unit pengelola', clean(p.unit));
  add(
    <FundingIcon />,
    'Pendanaan',
    funding ?? fundingDetail,
    funding && fundingDetail && fundingDetail !== funding ? fundingDetail : undefined,
  );
  add(<ClockIcon />, 'Durasi', clean(p.duration));
  add(<ChannelIcon />, 'Kanal usulan', clean(p.channel));
  return rows;
}

/** Kartu info ringkas di kolom kanan (ikon + label + nilai). Baris kosong disembunyikan; kartu tidak dirender bila semua kosong. */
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
      className={`rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 ${className}`}
    >
      <dl className="space-y-4">
        {rows.map((row) => (
          <div key={row.term} className="flex gap-3">
            <span className="mt-0.5 text-neutral-500">{row.icon}</span>
            <div className="min-w-0">
              <dt className="text-sm text-neutral-500">{row.term}</dt>
              <dd className="mt-0.5 text-base font-semibold leading-snug text-navy-900">
                {row.value}
              </dd>
              {row.detail && <dd className="mt-0.5 text-sm text-neutral-500">{row.detail}</dd>}
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
