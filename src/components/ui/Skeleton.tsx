interface SkeletonProps {
  className?: string;
}

/** Blok placeholder saat memuat. Dekoratif — sertakan teks status terpisah untuk pembaca layar. */
export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse bg-navy-900/10 motion-reduce:animate-none ${className}`}
    />
  );
}
