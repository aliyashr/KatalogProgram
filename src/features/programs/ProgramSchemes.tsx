import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Scheme, Scope } from '../../lib/schemes';
import { getTktLabel } from '../../lib/tkt';

interface ProgramSchemesProps {
  programSlug: string;
  schemes: Scheme[];
  /** Pratinjau admin: ruang lingkup ditampilkan sebagai teks, bukan tautan. */
  preview?: boolean;
}

function Chevron({ open, className = 'h-4 w-4' }: { open: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`${className} shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/detail:translate-x-0.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/**
 * Satu ruang lingkup: baris (nomor, nama, chevron) membuka-tutup persyaratannya; panah di kanan
 * menuju halaman detail ruang lingkup. Keduanya elemen terpisah agar tidak ada tautan di dalam tombol.
 */
function ScopeItem({
  scope,
  index,
  programSlug,
  preview,
}: {
  scope: Scope;
  index: number;
  programSlug: string;
  preview: boolean;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <li className={`transition-colors ${open ? 'bg-tkt-range/30' : ''}`}>
      <div className="flex items-center">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="group/scope flex min-w-0 flex-1 items-center gap-4 py-4 pl-5 pr-3 text-left transition-colors hover:bg-tkt-range/50 sm:gap-6 sm:pl-6"
        >
          <span
            aria-hidden="true"
            className="w-6 shrink-0 text-sm font-semibold tabular-nums text-navy-500"
          >
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="min-w-0 flex-1 text-sm text-navy-900 sm:text-base">{scope.name}</span>
          <span className="text-navy-500 group-hover/scope:text-navy-900">
            <Chevron open={open} />
          </span>
        </button>
        {!preview && (
          <Link
            to={`/program/${programSlug}/${scope.slug}`}
            aria-label={`Lihat detail ${scope.name}`}
            title="Lihat detail"
            className="group/detail mr-3 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-navy-500 transition-colors hover:bg-navy-900 hover:text-white sm:mr-4"
          >
            <ArrowRight />
          </Link>
        )}
      </div>

      {open && (
        // Menjorok sejajar dengan nama ruang lingkup (lebar nomor + jarak).
        <div id={panelId} className="animate-drop pb-5 pl-[3.75rem] pr-6 sm:pl-[4.5rem]">
          <p className="text-xs font-semibold uppercase tracking-wide text-navy-500">Persyaratan</p>
          {scope.requirements.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-navy-900 marker:text-navy-500">
              {scope.requirements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-neutral-500">Persyaratan belum tersedia.</p>
          )}
        </div>
      )}
    </li>
  );
}

function SchemeItem({
  scheme,
  programSlug,
  preview,
}: {
  scheme: Scheme;
  programSlug: string;
  preview: boolean;
}) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const hasTkt = scheme.tkt_start !== null && scheme.tkt_end !== null;
  const count = scheme.scopes.length;

  return (
    // Garis kartu menjadi navy dan kartu sedikit terangkat saat terbuka.
    <li
      className={`overflow-hidden rounded-2xl border bg-white transition-colors ${
        open ? 'border-navy-500/40 shadow-panel' : 'border-neutral-200'
      }`}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={count > 0 ? listId : undefined}
        disabled={count === 0}
        onClick={() => setOpen((v) => !v)}
        className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors enabled:hover:bg-tkt-range/40 disabled:cursor-default sm:px-6 sm:py-5"
      >
        {/* Langsung nama skema (+ TKT bila ada); daftar ruang lingkup muncul saat dibuka. */}
        <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-base font-bold text-navy-900 sm:text-lg">{scheme.name}</span>
          {hasTkt && (
            <span className="rounded-md bg-tkt-range px-2 py-0.5 text-xs font-bold text-navy-900">
              {getTktLabel(scheme)}
            </span>
          )}
          {count === 0 && (
            <span className="text-sm text-neutral-500">Ruang lingkup belum tersedia</span>
          )}
        </span>
        {count > 0 && (
          // Tombol bulat: biru lembut saat tertutup, navy saat terbuka/disorot.
          <span
            aria-hidden="true"
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
              open
                ? 'bg-navy-900 text-white'
                : 'bg-tkt-range text-navy-900 group-hover:bg-navy-900 group-hover:text-white'
            }`}
          >
            <Chevron open={open} />
          </span>
        )}
      </button>

      {open && count > 0 && (
        <ul
          id={listId}
          aria-label={`Ruang lingkup ${scheme.name}`}
          className="animate-drop divide-y divide-neutral-200 border-t border-neutral-200"
        >
          {scheme.scopes.map((scope, i) => (
            <ScopeItem
              key={scope.slug}
              scope={scope}
              index={i}
              programSlug={programSlug}
              preview={preview}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

/**
 * Daftar skema pendanaan program. Tiap skema dibuka untuk menampilkan ruang lingkupnya; tiap
 * ruang lingkup bisa dibuka untuk melihat persyaratan, dan panahnya menuju halaman detail.
 */
export function ProgramSchemes({ programSlug, schemes, preview = false }: ProgramSchemesProps) {
  if (schemes.length === 0) return null;
  return (
    <section aria-labelledby="program-schemes">
      {/* Judul tidak ditampilkan (permintaan pemilik produk); tetap ada untuk pembaca layar. */}
      <h2 id="program-schemes" className="sr-only">
        Skema
      </h2>
      <ul className="space-y-3">
        {schemes.map((scheme) => (
          <SchemeItem
            key={scheme.name}
            scheme={scheme}
            programSlug={programSlug}
            preview={preview}
          />
        ))}
      </ul>
    </section>
  );
}
