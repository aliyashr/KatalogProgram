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

const scopeRow =
  'flex items-center justify-between gap-4 rounded-lg bg-neutral-100 px-4 py-3 text-sm font-medium text-navy-900 sm:text-base';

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
    <li
      className={`rounded-xl border bg-white transition-colors ${open ? 'border-navy-500/40' : 'border-neutral-200'}`}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={count > 0 ? listId : undefined}
        disabled={count === 0}
        onClick={() => setOpen((v) => !v)}
        className="group flex w-full items-center justify-between gap-4 rounded-xl px-4 py-3.5 text-left transition-colors enabled:hover:bg-tkt-range/40 disabled:cursor-default sm:px-5"
      >
        <span className="min-w-0">
          <span className="block text-base font-semibold text-navy-900">{scheme.name}</span>
          <span className="mt-0.5 block text-sm text-neutral-500">
            {hasTkt && <span className="font-semibold text-navy-700">{getTktLabel(scheme)}</span>}
            {hasTkt && ' · '}
            {count > 0 ? `${count} ruang lingkup` : 'Ruang lingkup belum tersedia'}
          </span>
        </span>
        {count > 0 && (
          // Pil penanda bisa dibuka: biru lembut saat tertutup, navy saat terbuka.
          <span
            aria-hidden="true"
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
              open
                ? 'bg-navy-900 text-white'
                : 'bg-tkt-range text-navy-900 group-hover:bg-navy-900 group-hover:text-white'
            }`}
          >
            {open ? 'Tutup' : 'Lihat ruang lingkup'}
            <Chevron open={open} />
          </span>
        )}
      </button>

      {open && count > 0 && (
        <ul
          id={listId}
          aria-label={`Ruang lingkup ${scheme.name}`}
          className="animate-drop space-y-2 border-t border-neutral-200 p-3 sm:px-4"
        >
          {scheme.scopes.map((scope) => (
            <li key={scope.slug}>
              {preview ? (
                <span className={scopeRow}>{scope.name}</span>
              ) : (
                <Link
                  to={`/program/${programSlug}/${scope.slug}`}
                  className={`${scopeRow} group/scope transition-colors hover:bg-tkt-range`}
                >
                  {scope.name}
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-sm font-semibold text-navy-500 underline-offset-4 group-hover/scope:text-navy-900 group-hover/scope:underline"
                  >
                    Lihat detail
                  </span>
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
