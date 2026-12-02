import { StatusBadge } from '../../components/ui/StatusBadge';
import { getProgramStatus, getStatusLabel } from '../../lib/status';
import type { Program } from '../../lib/supabase';
import { getTktLabel, isInRange, TKT_GROUPS, TKT_LEVELS } from '../../lib/tkt';
import { TktCheck } from './TktCells';

interface TktTableProps {
  programs: Program[];
  onSelect: (slug: string) => void;
}

/** Header: garis tipis di awal kelompok (4, 7) agar label kelompok terbaca per 3 kolom. */
function headerBorder(n: number): string {
  return TKT_GROUPS.some((g) => g.start === n && n !== 1) ? 'border-l border-white/15' : '';
}

/**
 * Tabel perbandingan TKT (desktop). Header navy dengan label kelompok gold; tiap baris
 * menampilkan rentang TKT sebagai satu kapsul biru lembut yang bersambung, dengan centang
 * navy di tiap level. Tanpa garis vertikal di badan tabel agar tidak kaku.
 * Seluruh baris bisa diklik; tombol judul menjadi target keyboard & pembaca layar.
 */
export function TktTable({ programs, onSelect }: TktTableProps) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-panel md:block">
      <table className="w-full table-fixed border-collapse text-left">
        <colgroup>
          <col className="w-[38%]" />
          {TKT_LEVELS.map((n) => (
            <col key={n} />
          ))}
        </colgroup>
        <thead className="bg-navy-900">
          <tr>
            <th
              rowSpan={2}
              scope="col"
              className="px-6 pb-4 align-bottom text-base font-bold text-white lg:text-lg"
            >
              Program
            </th>
            {TKT_GROUPS.map((g) => (
              <th
                key={g.key}
                colSpan={3}
                scope="colgroup"
                className={`px-2 pb-1 pt-4 text-center text-xs font-semibold uppercase tracking-wider text-gold ${
                  g.start === 1 ? '' : 'border-l border-white/15'
                }`}
              >
                {g.label}
              </th>
            ))}
          </tr>
          <tr>
            {TKT_LEVELS.map((n) => (
              <th
                key={n}
                scope="col"
                className={`${headerBorder(n)} pb-4 pt-1 text-center text-base font-bold text-white lg:text-lg`}
              >
                <span className="sr-only">TKT </span>
                {n}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {programs.map((p) => (
            <tr
              key={p.id}
              onClick={() => onSelect(p.slug)}
              className="group cursor-pointer border-t border-neutral-200"
            >
              <th
                scope="row"
                className="px-6 py-5 align-middle font-normal transition-colors group-hover:bg-neutral-100"
              >
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(p.slug);
                  }}
                  className="rounded text-left text-base font-semibold leading-snug text-navy-900 lg:text-lg"
                >
                  {p.title}
                </button>
                <p className="mt-1 text-sm font-bold text-navy-900">{getTktLabel(p)}</p>
                <StatusBadge
                  status={getProgramStatus(p)}
                  label={getStatusLabel(p)}
                  variant="soft"
                  className="mt-2"
                />
              </th>
              {TKT_LEVELS.map((n) => {
                const inRange = isInRange(n, p);
                return (
                  <td
                    key={n}
                    className="px-0 align-middle transition-colors group-hover:bg-neutral-100"
                  >
                    {inRange && (
                      <div
                        className={`flex h-12 items-center justify-center bg-tkt-range ${
                          n === p.tkt_start ? 'ml-2 rounded-l-full' : ''
                        } ${n === p.tkt_end ? 'mr-2 rounded-r-full' : ''}`}
                      >
                        <TktCheck />
                      </div>
                    )}
                    <span className="sr-only">{inRange ? 'Ya' : 'Tidak'}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
