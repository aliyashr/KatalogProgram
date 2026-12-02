import { useState } from 'react';
import {
  useFieldArray,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form';
import { TKT_LEVELS } from '../../lib/tkt';
import { FieldError, hintClass, inputClass, labelClass, smallButtonClass } from './formStyles';
import type { ProgramFormValues } from './programSchema';

type SchemeErrors = NonNullable<FieldErrors<ProgramFormValues>['schemes']>[number];

interface SharedProps {
  control: Control<ProgramFormValues>;
  register: UseFormRegister<ProgramFormValues>;
}

const boxClass = 'rounded-xl border border-navy-900/10 bg-white';

const EMPTY_SCOPE = { slug: '', name: '', description: '', outputs: '', requirements: '' };

/** Satu ruang lingkup: ringkas (nama + Edit) atau terbuka untuk diedit. */
function ScopeEditor({
  control,
  register,
  schemeIndex,
  index,
  total,
  errors,
  onRemove,
  onMove,
}: SharedProps & {
  schemeIndex: number;
  index: number;
  total: number;
  errors: NonNullable<SchemeErrors>['scopes'];
  onRemove: () => void;
  onMove: (to: number) => void;
}) {
  const base = `schemes.${schemeIndex}.scopes.${index}` as const;
  const [name, slug] = useWatch({ control, name: [`${base}.name`, `${base}.slug`] });
  // Ruang lingkup baru langsung terbuka; yang sudah tersimpan ringkas agar daftar mudah dipindai.
  const [open, setOpen] = useState(slug === '');
  const rowErrors = errors?.[index];
  const expanded = open || Boolean(rowErrors);
  const id = `scheme-${schemeIndex}-scope-${index}`;
  const n = index + 1;

  return (
    <li className={boxClass}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
        <p className="min-w-0 truncate text-sm font-medium text-navy-900">
          {name.trim() || `Ruang lingkup ${n}`}
        </p>
        <div className="flex items-center">
          <button
            type="button"
            className={smallButtonClass}
            disabled={index === 0}
            onClick={() => onMove(index - 1)}
            aria-label={`Naikkan ruang lingkup ${n}`}
          >
            Naik
          </button>
          <button
            type="button"
            className={smallButtonClass}
            disabled={index === total - 1}
            onClick={() => onMove(index + 1)}
            aria-label={`Turunkan ruang lingkup ${n}`}
          >
            Turun
          </button>
          <button
            type="button"
            className={smallButtonClass}
            onClick={onRemove}
            aria-label={`Hapus ruang lingkup ${n}`}
          >
            Hapus
          </button>
          <button
            type="button"
            className={smallButtonClass}
            aria-expanded={expanded}
            aria-controls={`${id}-body`}
            onClick={() => setOpen(!expanded)}
          >
            {expanded ? 'Tutup' : 'Edit'}
          </button>
        </div>
      </div>

      {expanded && (
        <div id={`${id}-body`} className="space-y-4 border-t border-navy-900/10 p-3 sm:p-4">
          <div>
            <label htmlFor={`${id}-name`} className={labelClass}>
              Nama ruang lingkup
            </label>
            <input
              id={`${id}-name`}
              type="text"
              placeholder="Penelitian Dosen Pemula (PDP)"
              className={inputClass}
              aria-invalid={rowErrors?.name ? true : undefined}
              aria-describedby={rowErrors?.name ? `${id}-name-error` : undefined}
              {...register(`${base}.name`)}
            />
            <FieldError id={`${id}-name-error`} message={rowErrors?.name?.message} />
          </div>
          <div>
            <label htmlFor={`${id}-description`} className={labelClass}>
              Deskripsi
            </label>
            <textarea
              id={`${id}-description`}
              rows={3}
              className={inputClass}
              {...register(`${base}.description`)}
            />
          </div>
          {(
            [
              [
                'outputs',
                'Luaran',
                'Satu artikel di jurnal bereputasi nasional\nDana maksimal Rp50.000.000\nJangka waktu 1 tahun',
              ],
              [
                'requirements',
                'Persyaratan',
                'Jabatan fungsional maksimal lektor\nAnggota pengusul minimal 2 orang',
              ],
            ] as const
          ).map(([field, label, placeholder]) => (
            <div key={field}>
              <label htmlFor={`${id}-${field}`} className={labelClass}>
                {label}
              </label>
              <p id={`${id}-${field}-hint`} className={hintClass}>
                Satu butir per baris.
              </p>
              <textarea
                id={`${id}-${field}`}
                rows={4}
                placeholder={placeholder}
                aria-describedby={`${id}-${field}-hint`}
                className={inputClass}
                {...register(`${base}.${field}`)}
              />
            </div>
          ))}
        </div>
      )}
    </li>
  );
}

function SchemeEditor({
  control,
  register,
  index,
  total,
  errors,
  onRemove,
  onMove,
}: SharedProps & {
  index: number;
  total: number;
  errors: SchemeErrors | undefined;
  onRemove: () => void;
  onMove: (to: number) => void;
}) {
  const scopes = useFieldArray({ control, name: `schemes.${index}.scopes` });
  const id = `scheme-${index}`;
  const n = index + 1;
  const tktError = errors?.tkt_start?.message ?? errors?.tkt_end?.message;

  return (
    <li className={`${boxClass} p-4 sm:p-5`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-navy-900">Skema {n}</p>
        <div className="-mr-2 flex items-center">
          <button
            type="button"
            className={smallButtonClass}
            disabled={index === 0}
            onClick={() => onMove(index - 1)}
            aria-label={`Naikkan skema ${n}`}
          >
            Naik
          </button>
          <button
            type="button"
            className={smallButtonClass}
            disabled={index === total - 1}
            onClick={() => onMove(index + 1)}
            aria-label={`Turunkan skema ${n}`}
          >
            Turun
          </button>
          <button
            type="button"
            className={smallButtonClass}
            onClick={onRemove}
            aria-label={`Hapus skema ${n}`}
          >
            Hapus
          </button>
        </div>
      </div>

      <div className="mt-3 space-y-4">
        <div>
          <label htmlFor={`${id}-name`} className={labelClass}>
            Nama skema
          </label>
          <input
            id={`${id}-name`}
            type="text"
            placeholder="Skema Penelitian Dasar"
            className={inputClass}
            aria-invalid={errors?.name ? true : undefined}
            aria-describedby={errors?.name ? `${id}-name-error` : undefined}
            {...register(`schemes.${index}.name`)}
          />
          <FieldError id={`${id}-name-error`} message={errors?.name?.message} />
        </div>
        <fieldset>
          <legend className={labelClass}>Rentang TKT skema (opsional)</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-3 sm:w-80">
            {(['tkt_start', 'tkt_end'] as const).map((field) => (
              <select
                key={field}
                aria-label={field === 'tkt_start' ? `TKT awal skema ${n}` : `TKT akhir skema ${n}`}
                aria-invalid={errors?.[field] ? true : undefined}
                aria-describedby={tktError ? `${id}-tkt-error` : undefined}
                className={`${inputClass} mt-0`}
                {...register(`schemes.${index}.${field}`)}
              >
                <option value="">{field === 'tkt_start' ? 'Awal' : 'Akhir'}</option>
                {TKT_LEVELS.map((l) => (
                  <option key={l} value={String(l)}>
                    TKT {l}
                  </option>
                ))}
              </select>
            ))}
          </div>
          <FieldError id={`${id}-tkt-error`} message={tktError} />
        </fieldset>

        <div>
          <p className={labelClass}>Ruang lingkup</p>
          <p className={hintClass}>
            Tiap ruang lingkup tampil di halaman sendiri berisi deskripsi, luaran, dan persyaratan.
          </p>
          {scopes.fields.length > 0 && (
            <ul className="mt-2 space-y-2">
              {scopes.fields.map((field, j) => (
                <ScopeEditor
                  key={field.id}
                  control={control}
                  register={register}
                  schemeIndex={index}
                  index={j}
                  total={scopes.fields.length}
                  errors={errors?.scopes}
                  onRemove={() => scopes.remove(j)}
                  onMove={(to) => scopes.move(j, to)}
                />
              ))}
            </ul>
          )}
          <button
            type="button"
            className={`${smallButtonClass} -ml-2.5 mt-2`}
            onClick={() => scopes.append({ ...EMPTY_SCOPE })}
          >
            + Tambah ruang lingkup
          </button>
        </div>
      </div>
    </li>
  );
}

/**
 * Skema pendanaan dan ruang lingkupnya (opsional), mis. BIMA Penelitian → Skema Penelitian
 * Dasar → Penelitian Dosen Pemula. Slug ruang lingkup dibuat otomatis saat disimpan.
 */
export function SchemesField({
  control,
  register,
  errors,
}: SharedProps & { errors: FieldErrors<ProgramFormValues>['schemes'] }) {
  const { fields, append, remove, move } = useFieldArray({ control, name: 'schemes' });

  return (
    <fieldset>
      <legend className="sr-only">Skema &amp; ruang lingkup</legend>
      <p className="text-sm text-navy-500">
        Opsional. Tampil di halaman detail sebagai daftar skema yang bisa dibuka.
      </p>
      {fields.length > 0 && (
        <ol className="mt-3 space-y-4">
          {fields.map((field, i) => (
            <SchemeEditor
              key={field.id}
              control={control}
              register={register}
              index={i}
              total={fields.length}
              errors={errors?.[i]}
              onRemove={() => remove(i)}
              onMove={(to) => move(i, to)}
            />
          ))}
        </ol>
      )}
      <button
        type="button"
        className={`${smallButtonClass} -ml-2.5 mt-2`}
        onClick={() => append({ name: '', tkt_start: '', tkt_end: '', scopes: [] })}
      >
        + Tambah skema
      </button>
    </fieldset>
  );
}
