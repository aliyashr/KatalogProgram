import {
  useFieldArray,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form';
import { FieldError, hintClass, inputClass, labelClass, smallButtonClass } from './formStyles';
import type { ProgramFormValues } from './programSchema';

interface TimelineFieldProps {
  control: Control<ProgramFormValues>;
  register: UseFormRegister<ProgramFormValues>;
  errors: FieldErrors<ProgramFormValues>['timeline'];
}

/** Baris tahapan dinamis {label, tanggal}. Di halaman publik diurutkan otomatis menurut tanggal. */
export function TimelineField({ control, register, errors }: TimelineFieldProps) {
  const { fields, append, remove } = useFieldArray({ control, name: 'timeline' });

  return (
    <fieldset>
      <legend className={labelClass}>Timeline</legend>
      <p className={hintClass}>Tahapan diurutkan otomatis menurut tanggal saat ditampilkan.</p>

      {fields.length > 0 && (
        <ol className="mt-2 space-y-3">
          {fields.map((field, index) => {
            const n = index + 1;
            const rowErrors = errors?.[index];
            const labelErrorId = `timeline-${index}-label-error`;
            const dateErrorId = `timeline-${index}-date-error`;
            return (
              <li key={field.id} className="flex flex-col gap-2 sm:flex-row sm:items-start">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Nama tahapan, mis. Penutupan pendaftaran"
                    aria-label={`Nama tahapan ${n}`}
                    aria-invalid={rowErrors?.label ? true : undefined}
                    aria-describedby={rowErrors?.label ? labelErrorId : undefined}
                    className={`${inputClass} mt-0`}
                    {...register(`timeline.${index}.label`)}
                  />
                  <FieldError id={labelErrorId} message={rowErrors?.label?.message} />
                </div>
                <div className="sm:w-44">
                  <input
                    type="date"
                    aria-label={`Tanggal tahapan ${n}`}
                    aria-invalid={rowErrors?.date ? true : undefined}
                    aria-describedby={rowErrors?.date ? dateErrorId : undefined}
                    className={`${inputClass} mt-0`}
                    {...register(`timeline.${index}.date`)}
                  />
                  <FieldError id={dateErrorId} message={rowErrors?.date?.message} />
                </div>
                <button
                  type="button"
                  className={`${smallButtonClass} self-start`}
                  onClick={() => remove(index)}
                  aria-label={`Hapus tahapan ${n}`}
                >
                  Hapus
                </button>
              </li>
            );
          })}
        </ol>
      )}

      <button
        type="button"
        className={`${smallButtonClass} -ml-2.5 mt-2`}
        onClick={() => append({ label: '', date: '' })}
      >
        + Tambah tahapan
      </button>
    </fieldset>
  );
}
