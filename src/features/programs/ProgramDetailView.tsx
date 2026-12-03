import { useLocation, useNavigate } from 'react-router-dom';
import { BackLink } from '../../components/ui/BackLink';
import type { Program } from '../../types/models';
import { parseSchemes } from '../../lib/schemes';
import { parseTimeline } from '../../lib/timeline';
import { getTktLabel } from '../../lib/tkt';
import { TktScale } from '../tkt/TktScale';
import { useCategories } from './api';
import { cameFromOpenPrograms } from './navState';
import { ApplyCard } from './ApplyCard';
import { ProgramInfoCard } from './ProgramInfoCard';
import { ProgramSchemes } from './ProgramSchemes';
import { ProgramSections } from './ProgramSections';
import { ProgramTimeline } from './ProgramTimeline';

export const detailContainer =
  'mx-auto w-full max-w-page px-4 pb-16 sm:px-8 lg:px-12 lg:pb-24 2xl:px-[70px]';
export const detailCard =
  'rounded-2xl border border-neutral-200 bg-white p-5 shadow-panel sm:p-7 lg:p-8';

/**
 * Kembali ke asal: popup "Pendaftaran sedang dibuka" bila detail dibuka dari sana (kembali lewat
 * riwayat agar popup terbuka lagi persis seperti sebelumnya), selain itu ke halaman kategori.
 */
function DetailBackLink({ categoryId }: { categoryId: number }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: categories } = useCategories();
  const category = categories?.find((c) => c.id === categoryId);

  if (cameFromOpenPrograms(location.state)) {
    // `key === 'default'`: tidak ada riwayat di aplikasi ini (mis. dibuka ulang) → buka popupnya langsung.
    const back = () =>
      location.key === 'default' ? navigate('/?daftar=dibuka', { replace: true }) : navigate(-1);
    return (
      <div className="flex h-10 items-center">
        <BackLink onClick={back} context="ke daftar pendaftaran yang sedang dibuka" />
      </div>
    );
  }

  // Tinggi tetap agar kartu tidak bergeser saat kategori selesai dimuat.
  return (
    <div className="flex h-10 items-center">
      {category && <BackLink to={`/kategori/${category.slug}`} context={`ke ${category.name}`} />}
    </div>
  );
}

function hasLeftContent(p: Program, extraCount: number): boolean {
  return (
    extraCount > 0 ||
    Boolean(p.about?.trim() || p.summary?.trim()) ||
    [p.goals, p.requirements, p.outputs].some((list) => list.some((s) => s.trim()))
  );
}

interface ProgramDetailViewProps {
  program: Program;
  /** Pratinjau admin: tanpa tautan internal agar form tidak ditinggalkan. */
  preview?: boolean;
}

/** Isi halaman detail program; dipakai halaman publik dan pratinjau di form admin. */
export function ProgramDetailView({ program, preview = false }: ProgramDetailViewProps) {
  const timeline = parseTimeline(program.timeline);
  const schemes = parseSchemes(program.schemes);
  const showLeft = hasLeftContent(program, timeline.length + schemes.length);

  return (
    <div className={detailContainer}>
      {preview ? <div className="h-10" /> : <DetailBackLink categoryId={program.category_id} />}

      <section aria-labelledby="program-title" className={detailCard}>
        <h1
          id="program-title"
          className="text-xl font-bold leading-tight text-navy-900 sm:text-2xl"
        >
          {program.title}
        </h1>
        <p className="mt-1 text-base text-navy-700 sm:text-lg">{getTktLabel(program)}</p>
        <TktScale program={program} size="lg" className="mt-4" />
      </section>

      <div
        className={`${detailCard} mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,440px)] lg:gap-12`}
      >
        {/* Di mobile kartu aksi tampil lebih dulu; kolom konten tidak punya elemen fokus, jadi urutan fokus tetap wajar. */}
        <div className="min-w-0 space-y-10">
          {showLeft ? (
            <>
              <ProgramSections program={program} />
              <ProgramSchemes programSlug={program.slug} schemes={schemes} preview={preview} />
              <ProgramTimeline items={timeline} />
            </>
          ) : (
            <p className="text-sm text-neutral-500">Informasi rinci program belum tersedia.</p>
          )}
        </div>
        <aside className="order-first space-y-5 lg:order-none">
          <ProgramInfoCard program={program} />
          <ApplyCard program={program} />
        </aside>
      </div>
    </div>
  );
}
