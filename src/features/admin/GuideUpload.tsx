import { useState, type ChangeEvent } from 'react';
import { GUIDE_MAX_BYTES, useUploadGuide } from './api';
import { describeError } from './errors';
import { FieldError, hintClass, labelClass, smallButtonClass } from './formStyles';

interface GuideUploadProps {
  /** guide_url saat ini ('' bila belum ada). */
  value: string;
  onChange: (url: string) => void;
  /** Dipakai sebagai nama folder di server agar berkas mudah ditelusuri. */
  slug: string;
  error?: string;
}

function fileName(url: string): string {
  try {
    // URL lengkap (lama) atau path unggahan relatif (/uploads/guides/...).
    const last = new URL(url, window.location.origin).pathname.split('/').pop() ?? '';
    return decodeURIComponent(last).replace(/^\d+-/, '') || url;
  } catch {
    return url;
  }
}

/** Unggah PDF panduan ke server, lalu isi `guide_url` dengan path-nya (/uploads/guides/...). */
export function GuideUpload({ value, onChange, slug, error }: GuideUploadProps) {
  const upload = useUploadGuide();
  const [localError, setLocalError] = useState<string | null>(null);

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLocalError(null);
    upload.reset();
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    if (!isPdf) {
      setLocalError('Berkas harus berformat PDF.');
      return;
    }
    if (file.size > GUIDE_MAX_BYTES) {
      setLocalError('Ukuran berkas maksimal 10 MB.');
      return;
    }
    upload.mutate({ file, slug }, { onSuccess: (url) => onChange(url) });
  };

  const message =
    localError ?? (upload.isError ? `Gagal mengunggah. ${describeError(upload.error)}` : error);

  return (
    <div>
      <label htmlFor="guide-file" className={labelClass}>
        Panduan (PDF)
      </label>
      <p className={hintClass}>Maksimal 10 MB. Ditampilkan sebagai tombol “Unduh Panduan”.</p>

      {value && (
        <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-navy-900">
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all font-medium underline underline-offset-2 hover:text-navy-500"
          >
            {fileName(value)}
            <span className="sr-only"> (membuka tab baru)</span>
          </a>
          <button
            type="button"
            className={smallButtonClass}
            onClick={() => onChange('')}
            disabled={upload.isPending}
          >
            Lepas panduan
          </button>
        </p>
      )}

      <input
        id="guide-file"
        type="file"
        accept="application/pdf,.pdf"
        onChange={onFile}
        disabled={upload.isPending}
        aria-invalid={message ? true : undefined}
        aria-describedby={message ? 'guide-error' : undefined}
        className="mt-2 block w-full text-sm text-navy-700 file:mr-3 file:rounded-lg file:border file:border-navy-900/15 file:bg-white file:px-4 file:py-2 file:text-sm file:font-semibold file:text-navy-900 file:transition-colors hover:file:bg-navy-900/5 disabled:opacity-60"
      />
      <p aria-live="polite" className="mt-1 text-sm text-navy-700">
        {upload.isPending ? 'Mengunggah…' : upload.isSuccess ? 'Berkas terunggah.' : ''}
      </p>
      <FieldError id="guide-error" message={message} />
    </div>
  );
}
