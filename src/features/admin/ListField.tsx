import { useFieldArray, type Control, type UseFormRegister } from 'react-hook-form';
import { hintClass, inputClass, labelClass, smallButtonClass } from './formStyles';
import type { ListFieldName, ProgramFormValues } from './programSchema';

interface ListFieldProps {
  name: ListFieldName;
  label: string;
  /** Kata benda untuk label tombol & aria, mis. "tujuan". */
  itemNoun: string;
  hint?: string;
  control: Control<ProgramFormValues>;
  register: UseFormRegister<ProgramFormValues>;
}

/** Daftar teks dinamis: tambah, hapus, dan urutkan (Naik/Turun). Butir kosong dibuang saat simpan. */
export function ListField({ name, label, itemNoun, hint, control, register }: ListFieldProps) {
  const { fields, append, remove, move } = useFieldArray({ control, name });

  return (
    <fieldset>
      <legend className={labelClass}>{label}</legend>
      {hint && <p className={hintClass}>{hint}</p>}

      {fields.length > 0 && (
        <ol className="mt-2 space-y-2">
          {fields.map((field, index) => {
            const n = index + 1;
            return (
              <li
                key={field.id}
                className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2"
              >
                <span
                  aria-hidden="true"
                  className="hidden w-5 text-right text-sm text-neutral-500 sm:block"
                >
                  {n}.
                </span>
                <input
                  type="text"
                  aria-label={`${label} ${n}`}
                  className={`${inputClass} mt-0 flex-1`}
                  {...register(`${name}.${index}.value`)}
                />
                <span className="flex shrink-0 gap-0.5">
                  <button
                    type="button"
                    className={smallButtonClass}
                    onClick={() => move(index, index - 1)}
                    disabled={index === 0}
                    aria-label={`Naikkan ${itemNoun} ${n}`}
                  >
                    Naik
                  </button>
                  <button
                    type="button"
                    className={smallButtonClass}
                    onClick={() => move(index, index + 1)}
                    disabled={index === fields.length - 1}
                    aria-label={`Turunkan ${itemNoun} ${n}`}
                  >
                    Turun
                  </button>
                  <button
                    type="button"
                    className={smallButtonClass}
                    onClick={() => remove(index)}
                    aria-label={`Hapus ${itemNoun} ${n}`}
                  >
                    Hapus
                  </button>
                </span>
              </li>
            );
          })}
        </ol>
      )}

      <button
        type="button"
        className={`${smallButtonClass} -ml-2.5 mt-2`}
        onClick={() => append({ value: '' })}
      >
        + Tambah {itemNoun}
      </button>
    </fieldset>
  );
}
