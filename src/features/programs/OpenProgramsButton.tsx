import { useOpenPrograms } from './api';

interface OpenProgramsButtonProps {
  onClick: () => void;
}

/** Tombol hijau "Pendaftaran sedang dibuka" + jumlah program yang sedang dibuka. */
export function OpenProgramsButton({ onClick }: OpenProgramsButtonProps) {
  const { data } = useOpenPrograms();
  const count = data?.reduce((sum, g) => sum + g.programs.length, 0);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className="inline-flex min-h-12 max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full bg-status-open px-6 py-2.5 text-center text-base font-semibold text-white transition-colors hover:bg-[#14532D] sm:flex-nowrap sm:px-7 sm:text-xl"
    >
      <span>Pendaftaran sedang dibuka</span>
      {count !== undefined && (
        <span className="font-normal text-white/85">
          <span aria-hidden="true">· </span>
          {count} program
        </span>
      )}
    </button>
  );
}
