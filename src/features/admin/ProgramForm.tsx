import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useId, useState, type ReactNode } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { buttonClass } from '../../components/ui/buttonStyles';
import { CloseButton } from '../../components/ui/CloseButton';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { getDateStatus, getProgramStatus, getStatusLabel, STATUS_TEXT } from '../../lib/status';
import type { Category, Program } from '../../lib/supabase';
import { slugify } from '../../lib/slug';
import { getStageLabel, getTktLabel, TKT_LEVELS, type TktInput } from '../../lib/tkt';
import { ProgramDetailView } from '../programs/ProgramDetailView';
import { ProgramModal } from '../programs/ProgramModal';
import { TktScale } from '../tkt/TktScale';
import { describeError } from './errors';
import { FieldError, hintClass, inputClass, labelClass } from './formStyles';
import { GuideUpload } from './GuideUpload';
import { ListField } from './ListField';
import {
  programFormSchema,
  toFormValues,
  toProgramPayload,
  type ProgramFormValues,
  type ProgramPayload,
} from './programSchema';
import { SchemesField } from './SchemesField';
import { TimelineField } from './TimelineField';

interface ProgramFormProps {
  /** Program yang diedit; tidak ada = buat baru. */
  program?: Program;
  defaultValues: ProgramFormValues;
  categories: Category[];
  /** Simpan ke server; lempar error bila gagal. */
  onSave: (payload: ProgramPayload) => Promise<Program>;
  /** Pesan sukses dari aksi sebelumnya (mis. setelah membuat atau menduplikat). */
  initialNotice?: string;
}

type FieldName = keyof ProgramFormValues;

/** Section form: tanpa garis tepi, cukup bayangan panel. */
const card = 'rounded-xl bg-white p-5 shadow-panel sm:p-6';

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={card}>
      <h2 id={id} className="text-base font-bold text-navy-900">
        {title}
      </h2>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

/** Pratinjau: popup program dulu, tombol "Detail" berpindah ke halaman detail. */
function PreviewDialogs({
  mode,
  program,
  onMode,
}: {
  mode: 'modal' | 'detail';
  program: Program;
  onMode: (mode: 'modal' | 'detail' | null) => void;
}) {
  const titleId = useId();
  if (mode === 'modal') {
    return (
      <ProgramModal
        program={program}
        onClose={() => onMode(null)}
        onDetail={() => onMode('detail')}
      />
    );
  }
  return (
    <Modal
      onClose={() => onMode(null)}
      labelledBy={titleId}
      className="max-w-[1440px] overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-900/10 px-5 py-3 sm:px-7">
        <h2 id={titleId} className="text-sm font-semibold text-navy-900">
          Pratinjau halaman detail
        </h2>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => onMode('modal')}>
            Lihat popup
          </Button>
          <CloseButton onClick={() => onMode(null)} label="Tutup pratinjau" />
        </div>
      </div>
      <ProgramDetailView program={program} preview />
    </Modal>
  );
}

export function ProgramForm({
  program,
  defaultValues,
  categories,
  onSave,
  initialNotice,
}: ProgramFormProps) {
  const isEdit = program !== undefined;
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | undefined>(initialNotice);
  const [preview, setPreview] = useState<{ mode: 'modal' | 'detail'; program: Program } | null>(
    null,
  );

  const {
    register,
    control,
    handleSubmit,
    getValues,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProgramFormValues>({
    resolver: zodResolver(programFormSchema),
    defaultValues,
  });

  const [title, tktStart, tktEnd, alwaysOpen, openDate, closeDate, statusOverride] = useWatch({
    control,
    name: [
      'title',
      'tkt_start',
      'tkt_end',
      'is_always_open',
      'open_date',
      'close_date',
      'status_override',
    ],
  });

  // Slug tidak diisi admin: program lama tetap memakai slug-nya, program baru dibuat dari judul saat disimpan.
  const slug = program?.slug ?? slugify(title);

  // Peringatan bawaan browser bila menutup tab dengan perubahan yang belum disimpan.
  useEffect(() => {
    if (!isDirty || isSubmitting) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty, isSubmitting]);

  const describedBy = (name: FieldName, hint?: boolean) =>
    [hint ? `${name}-hint` : null, errors[name] ? `${name}-error` : null]
      .filter(Boolean)
      .join(' ') || undefined;

  const a11y = (name: FieldName, hint?: boolean) => ({
    id: name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': describedBy(name, hint),
  });

  const err = (name: FieldName) => (
    <FieldError id={`${name}-error`} message={errors[name]?.message} />
  );

  const tktPreview: TktInput = {
    tkt_start: /^[1-9]$/.test(tktStart) ? Number(tktStart) : null,
    tkt_end: /^[1-9]$/.test(tktEnd) ? Number(tktEnd) : null,
  };
  const tktIncomplete = tktPreview.tkt_start === null || tktPreview.tkt_end === null;

  const statusInput = {
    is_always_open: alwaysOpen,
    open_date: openDate || null,
    close_date: closeDate || null,
    status_override: statusOverride || null,
  };
  const dateStatus = getDateStatus(statusInput);

  const openPreview = () => {
    const payload = toProgramPayload(getValues());
    const now = new Date().toISOString();
    setPreview({
      mode: 'modal',
      program: {
        ...payload,
        org: program?.org ?? null,
        funding_detail: program?.funding_detail ?? null,
        slug: slug || 'pratinjau',
        id: program?.id ?? 'pratinjau',
        created_at: program?.created_at ?? now,
        updated_at: now,
      },
    });
  };

  const onValid = async (values: ProgramFormValues) => {
    setSubmitError(null);
    setNotice(undefined);
    try {
      const saved = await onSave(toProgramPayload(values));
      if (isEdit) {
        reset(toFormValues(saved));
        setNotice('Perubahan disimpan.');
      }
    } catch (error) {
      setSubmitError(describeError(error));
    }
  };

  const onInvalid = () => {
    setNotice(undefined);
    setSubmitError('Data belum bisa disimpan. Periksa isian yang ditandai.');
  };

  return (
    <>
      <form noValidate onSubmit={handleSubmit(onValid, onInvalid)} className="space-y-5">
        <div aria-live="polite">
          {notice && (
            <p className="rounded-lg bg-white px-4 py-3 text-sm text-navy-900 shadow-panel">
              {notice}
            </p>
          )}
        </div>

        <Section title="Informasi dasar">
          <div>
            <label htmlFor="title" className={labelClass}>
              Judul program
            </label>
            <input type="text" className={inputClass} {...a11y('title')} {...register('title')} />
            {err('title')}
          </div>

          <div>
            <label htmlFor="category_id" className={labelClass}>
              Kategori
            </label>
            <select className={inputClass} {...a11y('category_id')} {...register('category_id')}>
              <option value="">Pilih kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name}
                </option>
              ))}
            </select>
            {err('category_id')}
          </div>

          <div>
            <label htmlFor="summary" className={labelClass}>
              Ringkasan
            </label>
            <p id="summary-hint" className={hintClass}>
              Satu–dua kalimat untuk popup program.
            </p>
            <textarea
              rows={2}
              className={inputClass}
              {...a11y('summary', true)}
              {...register('summary')}
            />
          </div>

          <div>
            <label htmlFor="about" className={labelClass}>
              Tentang program
            </label>
            <p id="about-hint" className={hintClass}>
              Deskripsi lengkap di halaman detail. Kosong = memakai ringkasan.
            </p>
            <textarea
              rows={5}
              className={inputClass}
              {...a11y('about', true)}
              {...register('about')}
            />
          </div>
        </Section>

        <Section title="Tingkat Kesiapterapan Teknologi (TKT)">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tkt_start" className={labelClass}>
                TKT awal
              </label>
              <select
                className={inputClass}
                {...a11y('tkt_start')}
                {...register('tkt_start', { deps: ['tkt_end'] })}
              >
                <option value="">Pilih</option>
                {TKT_LEVELS.map((n) => (
                  <option key={n} value={String(n)}>
                    TKT {n}
                  </option>
                ))}
              </select>
              {err('tkt_start')}
            </div>
            <div>
              <label htmlFor="tkt_end" className={labelClass}>
                TKT akhir
              </label>
              <select
                className={inputClass}
                {...a11y('tkt_end')}
                {...register('tkt_end', { deps: ['tkt_start'] })}
              >
                <option value="">Pilih</option>
                {TKT_LEVELS.map((n) => (
                  <option key={n} value={String(n)}>
                    TKT {n}
                  </option>
                ))}
              </select>
              {err('tkt_end')}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-navy-900">Pratinjau</p>
            {tktIncomplete ? (
              <p className="mt-2 text-sm text-navy-500">
                Pilih TKT awal dan akhir untuk melihat skala.
              </p>
            ) : (
              <>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
                  <span className="font-bold text-navy-900">{getTktLabel(tktPreview)}</span>
                  <span className="text-navy-500">{getStageLabel(tktPreview)}</span>
                </div>
                <TktScale program={tktPreview} size="md" className="mt-2" />
              </>
            )}
          </div>
        </Section>

        <Section title="Pendaftaran">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              className="mt-0.5 h-5 w-5 shrink-0 accent-navy-900"
              {...register('is_always_open', { deps: ['open_date', 'close_date'] })}
            />
            <span className="text-sm font-medium text-navy-900">Dibuka sepanjang tahun</span>
          </label>

          {!alwaysOpen && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="open_date" className={labelClass}>
                  Tanggal buka
                </label>
                <input
                  type="date"
                  className={inputClass}
                  {...a11y('open_date')}
                  {...register('open_date', { deps: ['close_date'] })}
                />
                {err('open_date')}
              </div>
              <div>
                <label htmlFor="close_date" className={labelClass}>
                  Tanggal tutup
                </label>
                <input
                  type="date"
                  className={inputClass}
                  {...a11y('close_date')}
                  {...register('close_date', { deps: ['open_date'] })}
                />
                {err('close_date')}
              </div>
            </div>
          )}

          <div className="sm:w-1/2">
            <label htmlFor="status_override" className={labelClass}>
              Status pendaftaran
            </label>
            <p id="status_override-hint" className={hintClass}>
              Biarkan “Otomatis” agar status mengikuti tanggal (WIB). Pilih status lain untuk
              memaksanya, mis. menutup lebih awal.
            </p>
            <select
              className={inputClass}
              {...a11y('status_override', true)}
              {...register('status_override')}
            >
              <option value="">Otomatis ({STATUS_TEXT[dateStatus]} menurut tanggal)</option>
              <option value="open">{STATUS_TEXT.open}</option>
              <option value="soon">{STATUS_TEXT.soon}</option>
              <option value="closed">{STATUS_TEXT.closed}</option>
            </select>
          </div>

          <div>
            <p className="text-sm font-medium text-navy-900">Status hari ini</p>
            <StatusBadge
              status={getProgramStatus(statusInput)}
              label={getStatusLabel(statusInput)}
              variant="soft"
              className="mt-2"
            />
          </div>

          <div>
            <label htmlFor="apply_url" className={labelClass}>
              Tautan pengajuan
            </label>
            <p id="apply_url-hint" className={hintClass}>
              Dibuka di tab baru lewat tombol “Buat Pengajuan” saat status Dibuka.
            </p>
            <input
              type="url"
              inputMode="url"
              placeholder="https://"
              className={inputClass}
              {...a11y('apply_url', true)}
              {...register('apply_url')}
            />
            {err('apply_url')}
          </div>

          <Controller
            control={control}
            name="guide_url"
            render={({ field, fieldState }) => (
              <GuideUpload
                value={field.value}
                onChange={(url) => field.onChange(url)}
                slug={slug}
                error={fieldState.error?.message}
              />
            )}
          />
        </Section>

        <Section title="Isi program">
          <ListField
            name="goals"
            label="Tujuan"
            placeholder={
              'Meningkatkan kualitas penelitian dosen\nMendorong publikasi ilmiah bereputasi'
            }
            register={register}
          />
          <ListField
            name="requirements"
            label="Persyaratan"
            placeholder={'Dosen tetap perguruan tinggi\nMemiliki NIDN/NIDK'}
            register={register}
          />
          <ListField
            name="outputs"
            label="Keluaran"
            placeholder={'Publikasi ilmiah (jurnal, prosiding)\nLaporan akhir'}
            register={register}
          />
          <TimelineField control={control} register={register} errors={errors.timeline} />
        </Section>

        <Section title="Skema & ruang lingkup">
          <SchemesField control={control} register={register} errors={errors.schemes} />
        </Section>

        <Section title="Informasi program">
          <div className="grid gap-5 sm:grid-cols-2">
            {(
              [
                ['unit', 'Unit pengelola'],
                ['funding_source', 'Sumber pendanaan'],
                ['duration', 'Durasi'],
                ['channel', 'Kanal pengajuan'],
              ] as const
            ).map(([name, label]) => (
              <div key={name}>
                <label htmlFor={name} className={labelClass}>
                  {label}
                </label>
                <input type="text" className={inputClass} {...a11y(name)} {...register(name)} />
              </div>
            ))}
          </div>
        </Section>

        <Section title="Publikasi">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              role="switch"
              className="mt-0.5 h-5 w-5 shrink-0 accent-navy-900"
              {...register('is_published')}
            />
            <span>
              <span className="block text-sm font-medium text-navy-900">Terbitkan di katalog</span>
              <span className="block text-xs text-navy-500">
                Bila tidak dicentang, program disimpan sebagai draf dan hanya terlihat oleh admin.
              </span>
            </span>
          </label>
          <div className="sm:w-48">
            <label htmlFor="sort_order" className={labelClass}>
              Urutan tampil
            </label>
            <p id="sort_order-hint" className={hintClass}>
              Angka kecil tampil lebih dulu.
            </p>
            <input
              type="number"
              step={1}
              className={inputClass}
              {...a11y('sort_order', true)}
              {...register('sort_order')}
            />
            {err('sort_order')}
          </div>
        </Section>

        <div className="sticky bottom-0 -mx-4 bg-white px-4 py-3 shadow-panel sm:mx-0 sm:rounded-xl">
          {submitError && (
            <p
              role="alert"
              className="mb-3 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger"
            >
              {submitError}
            </p>
          )}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            <Button variant="secondary" onClick={openPreview} aria-haspopup="dialog">
              Pratinjau
            </Button>
            <Link to="/admin" className={buttonClass('secondary')}>
              {isDirty ? 'Batal' : 'Kembali'}
            </Link>
            <Button type="submit" disabled={isSubmitting} className="sm:min-w-32">
              {isSubmitting ? 'Menyimpan…' : 'Simpan'}
            </Button>
          </div>
        </div>
      </form>

      {preview && (
        <PreviewDialogs
          mode={preview.mode}
          program={preview.program}
          onMode={(mode) => setPreview(mode ? { ...preview, mode } : null)}
        />
      )}
    </>
  );
}
