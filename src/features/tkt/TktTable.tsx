import { StatusBadge } from '../../components/ui/StatusBadge';
import { getProgramStatus, getStatusLabel } from '../../lib/status';
import type { Program } from '../../lib/supabase';
import { getTktLabel, isInRange, TKT_GROUPS, TKT_LEVELS } from '../../lib/tkt';
import { stagger } from '../../lib/motion';
import { TktCheck } from './TktCells';

interface TktTableProps {
  programs: Program[];
  onSelect: (slug: string) => void;
}

const isGroupStart = (n: number) => TKT_GROUPS.some((g) => g.start === n);

/**
 * Tabel perbandingan TKT (desktop). Baris terpisah (border-spacing vertikal), kolom menyatu:
 * tiap baris tampil sebagai satu strip bersudut kecil. Header navy (label kelompok gold, angka
 * putih); sel dalam rentang biru lembut bercentang navy, di luar rentang abu netral. Garis tipis
 * hanya di awal kelompok (1, 4, 7). Seluruh baris bisa diklik; tombol judul untuk keyboard.
 */
export function TktTable({ programs, onSelect }: TktTableProps) {
  return (
    <div className="hidden rounded-xl border border-neutral-200 bg-white px-3 py-1 shadow-panel md:block lg:px-4">
      <table className="w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-2 text-left">
        <colgroup>
          <col className="w-[38%]" />
          {TKT_LEVELS.map((n) => (
            <col key={n} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th
              scope="col"
              className="rounded-l-md bg-navy-900 px-5 text-center align-middle text-base font-bold text-white lg:text-lg"
            >
              Program
            </th>
            {/* Satu baris header: label kelompok + angka 1–9 di bawahnya, sejajar dengan 3 kolom tiap kelompok. */}
            {TKT_GROUPS.map((g, i) => (
              <th
                key={g.key}
                colSpan={3}
                scope="colgroup"
                className={`border-l border-white/20 bg-navy-900 pb-3 pt-3 text-center ${
                  i === TKT_GROUPS.length - 1 ? 'rounded-r-md' : ''
                }`}
              >
                <span className="block px-2 text-sm font-semibold text-gold">{g.label}</span>
                <span className="mt-2 grid grid-cols-3 text-base font-bold text-white lg:text-lg">
                  {TKT_LEVELS.filter((n) => n >= g.start && n <= g.end).map((n) => (
                    <span key={n}>
                      <span className="sr-only">TKT </span>
                      {n}
                    </span>
                  ))}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {programs.map((p, i) => (
            <tr
              key={p.id}
              onClick={() => onSelect(p.slug)}
              style={stagger(i)}
              className="group animate-rise cursor-pointer"
            >
              <th
                scope="row"
                className="rounded-l-md border-y border-l border-neutral-200 bg-white px-5 py-4 align-middle font-normal transition-colors group-hover:bg-neutral-100"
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
                    className={`border-y border-neutral-200 text-center align-middle transition-colors ${
                      isGroupStart(n) ? 'border-l' : ''
                    } ${n === 9 ? 'rounded-r-md border-r' : ''} ${
                      inRange ? 'bg-tkt-range' : 'bg-neutral-100 group-hover:bg-neutral-200'
                    }`}
                  >
                    {inRange && (
                      <TktCheck
                        className="animate-check"
                        style={{ animationDelay: `${300 + Math.min(i, 8) * 120 + n * 55}ms` }}
                      />
                    )}
                    <span className="sr-only">
                      TKT {n}: {inRange ? 'Ya' : 'Tidak'}
                    </span>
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
