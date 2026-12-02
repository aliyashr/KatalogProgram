import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Scheme } from '../../lib/schemes';
import { getTktLabel } from '../../lib/tkt';

interface ProgramSchemesProps {
  programSlug: string;
  schemes: Scheme[];
  /** Pratinjau admin: ruang lingkup ditampilkan sebagai teks, bukan tautan. */
  preview?: boolean;
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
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
      className="h-4 w-4 shrink-0 text-navy-500 transition-transform duration-200 group-hover/scope:translate-x-1 group-hover/scope:text-navy-900"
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

const scopeRow = 'flex items-center gap-4 px-5 py-4 sm:gap-6 sm:px-6';

function ScopeContent({ index, name }: { index: number; name: string }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="w-6 shrink-0 text-sm font-semibold tabular-nums text-navy-500"
      >
        {String(index + 1).padStart(2, '0')}
      </span>
      <span className="min-w-0 flex-1 text-sm text-navy-900 sm:text-base">{name}</span>
    </>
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
        <span className="min-w-0">
          <span className="block text-base font-bold text-navy-900 sm:text-lg">{scheme.name}</span>
          <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-neutral-500">
            {hasTkt && (
              <span className="rounded-md bg-tkt-range px-2 py-0.5 text-xs font-bold text-navy-900">
                {getTktLabel(scheme)}
              </span>
            )}
            {count > 0 ? `${count} ruang lingkup` : 'Ruang lingkup belum tersedia'}
          </span>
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
            <li key={scope.slug}>
              {preview ? (
                <span className={scopeRow}>
                  <ScopeContent index={i} name={scope.name} />
                </span>
              ) : (
                <Link
                  to={`/program/${programSlug}/${scope.slug}`}
                  className={`${scopeRow} group/scope transition-colors hover:bg-tkt-range/50`}
                >
                  <ScopeContent index={i} name={scope.name} />
                  <ArrowRight />
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

/**
 * Daftar skema pendanaan program. Tiap skema bisa dibuka (panah kecil) untuk menampilkan
 * ruang lingkupnya; tiap ruang lingkup menuju halaman sendiri berisi deskripsi, luaran, persyaratan.
 */
export function ProgramSchemes({ programSlug, schemes, preview = false }: ProgramSchemesProps) {
  if (schemes.length === 0) return null;
  return (
    <section aria-labelledby="program-schemes">
      <h2 id="program-schemes" className="text-base font-bold text-navy-900 sm:text-lg">
        Skema
      </h2>
      <ul className="mt-3 space-y-3">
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
