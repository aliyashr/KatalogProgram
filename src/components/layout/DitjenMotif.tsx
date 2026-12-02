/**
 * Pola kotak dari logo Ditjen Risbang (`assets/logos/Ditjen Risbang kuning.png`), dibuat ulang
 * sebagai SVG agar tetap tajam saat diperbesar. Grid 6×4; tiap kotak menyentuh tetangganya di sudut.
 */
const SQUARES: ReadonlyArray<readonly [col: number, row: number]> = [
  [1, 0],
  [2, 1],
  [4, 1],
  [0, 2],
  [3, 2],
  [5, 2],
  [2, 3],
];

function MotifShape({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 30 20" className={className} aria-hidden="true" focusable="false">
      {SQUARES.map(([c, r]) => (
        <rect key={`${c}-${r}`} x={c * 5 + 0.2} y={r * 5 + 0.2} width="4.6" height="4.6" rx="0.4" />
      ))}
    </svg>
  );
}

/**
 * Motif latar halaman publik: beberapa pola kotak kuning pudar di tepi layar, menempel saat
 * menggulir. Area tengah dibiarkan bersih; kartu & panel tetap putih di atasnya.
 */
export function DitjenMotif() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden fill-[#FFCB05]"
    >
      <MotifShape className="absolute -right-10 top-[18%] w-48 opacity-30 sm:w-72 lg:w-96" />
      <MotifShape className="absolute -left-12 bottom-[8%] w-40 opacity-30 sm:w-64 lg:w-80" />
      <MotifShape className="absolute bottom-[4%] right-[10%] hidden w-36 opacity-20 lg:block" />
    </div>
  );
}
