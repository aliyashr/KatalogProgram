import { Link, useNavigate } from 'react-router-dom';
import { getStatusLabel } from '../../lib/status';
import type { Program } from '../../types/models';
import { getTktEndpoints, isInRange, TKT_GROUPS, TKT_LEVELS } from '../../lib/tkt';
import { stagger } from '../../lib/motion';
import { TktCheck } from './TktCells';
import { getTktTone } from './tktStyles';

interface TktTableProps {
  programs: Program[];
}

const isGroupStart = (n: number) => TKT_GROUPS.some((g) => g.start === n);

/**
 * Tabel perbandingan TKT (desktop). Baris terpisah (border-spacing vertikal), kolom menyatu:
 * tiap baris tampil sebagai satu strip bersudut kecil. Header navy (label kelompok gold, angka
 * putih); sel dalam rentang biru lembut bercentang navy, di luar rentang abu netral. Garis tipis
 * hanya di awal kelompok (1, 4, 7). Seluruh baris bisa diklik; tombol judul untuk keyboard.
 */
export function TktTable({ programs }: TktTableProps) {
  const navigate = useNavigate();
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
              onClick={() => navigate(`/program/${p.slug}`)}
              style={stagger(i)}
              className="group animate-rise cursor-pointer"
            >
              <th
                scope="row"
                className="rounded-l-md border-y border-l border-neutral-200 bg-white px-5 py-4 align-middle font-normal transition-colors group-focus-within:border-y-navy-500/50 group-focus-within:border-l-navy-500/50 group-hover:border-y-navy-500/50 group-hover:border-l-navy-500/50 group-hover:bg-tkt-range/50"
              >
                <Link
                  to={`/program/${p.slug}`}
                  onClick={(e) => e.stopPropagation()}
                  className="block rounded text-left text-base font-semibold leading-snug text-navy-900 decoration-navy-500/60 underline-offset-4 group-hover:underline lg:text-lg"
                >
                  {p.title}
                </Link>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                  {/* Status cukup teks abu, tanpa chip, agar kolom program tidak ramai. */}
                  <span className="text-sm text-neutral-500">{getStatusLabel(p)}</span>
                  {/* Petunjuk muncul saat baris disorot; tempatnya selalu ada agar baris tidak bergeser. */}
                  <span
                    aria-hidden="true"
                    className="text-xs font-medium text-navy-500 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
                  >
                    Klik untuk melihat detail program
                  </span>
                </div>
              </th>
              {TKT_LEVELS.map((n) => {
                const inRange = isInRange(n, p);
                const { entry, target } = getTktEndpoints(n, p);
                const role =
                  entry && target ? 'entry & target' : entry ? 'entry' : target ? 'target' : '';
                return (
                  <td
                    key={n}
                    className={`border-y border-neutral-200 text-center align-middle transition-colors group-focus-within:border-y-navy-500/50 group-hover:border-y-navy-500/50 ${
                      isGroupStart(n) ? 'border-l' : ''
                    } ${
                      n === 9
                        ? 'rounded-r-md border-r group-focus-within:border-r-navy-500/50 group-hover:border-r-navy-500/50'
                        : ''
                    } ${
                      inRange
                        ? 'bg-tkt-range group-hover:bg-tkt-range-hover'
                        : 'bg-neutral-100 group-hover:bg-neutral-200'
                    }`}
                  >
                    {inRange && (
                      // Ruang label selalu ada pada sel bercentang agar lingkaran sebaris sejajar.
                      <span className="flex flex-col items-center gap-1 pt-3.5">
                        <TktCheck
                          tone={getTktTone(n, p) ?? 'mid'}
                          className="animate-check"
                          style={{ animationDelay: `${300 + Math.min(i, 8) * 120 + n * 55}ms` }}
                        />
                        <span
                          aria-hidden="true"
                          className="min-h-2.5 text-[10px] font-bold uppercase leading-none tracking-wide text-navy-700 lg:text-[11px]"
                        >
                          {entry && <span className="block">Entry</span>}
                          {target && (
                            <span className={`block ${entry ? 'mt-0.5' : ''}`}>Target</span>
                          )}
                        </span>
                      </span>
                    )}
                    <span className="sr-only">
                      TKT {n}: {inRange ? 'Ya' : 'Tidak'}
                      {role && ` (TKT ${role})`}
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
