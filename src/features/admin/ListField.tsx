import type { UseFormRegister } from 'react-hook-form';
import { hintClass, inputClass, labelClass } from './formStyles';
import type { ListFieldName, ProgramFormValues } from './programSchema';

interface ListFieldProps {
  name: ListFieldName;
  label: string;
  /** Contoh isi untuk placeholder, satu butir per baris. */
  placeholder?: string;
  register: UseFormRegister<ProgramFormValues>;
}

/**
 * Daftar butir sebagai satu textarea: satu butir per baris. Urutan baris = urutan tampil;
 * baris kosong dan penanda daftar ("-", "1.") dibuang saat disimpan (`toProgramPayload`).
 */
export function ListField({ name, label, placeholder, register }: ListFieldProps) {
  const hintId = `${name}-hint`;
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>
      <p id={hintId} className={hintClass}>
        Tulis satu butir per baris. Tampil sebagai daftar berpoin.
      </p>
      <textarea
        id={name}
        rows={4}
        aria-describedby={hintId}
        placeholder={placeholder}
        className={inputClass}
        {...register(name)}
      />
    </div>
  );
}
