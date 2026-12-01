import type { ReactNode } from 'react';

interface PagePlaceholderProps {
  title: string;
  children?: ReactNode;
}

/** Placeholder sementara untuk halaman yang dibangun di fase berikutnya. */
export function PagePlaceholder({ title, children }: PagePlaceholderProps) {
  return (
    <section className="mx-auto w-full max-w-page px-4 py-16 text-center sm:px-8 lg:px-16">
      <h1 className="text-2xl font-bold text-black sm:text-3xl">{title}</h1>
      <div className="mt-3 text-neutral-500">{children ?? 'Segera hadir.'}</div>
    </section>
  );
}
