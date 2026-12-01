import type { ReactNode } from 'react';
import type { Program } from '../../lib/supabase';

type SectionsProgram = Pick<Program, 'about' | 'summary' | 'goals' | 'requirements' | 'outputs'>;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-base font-bold text-navy-900 sm:text-lg">{title}</h2>
      <div className="mt-2 text-sm leading-relaxed text-navy-700 sm:text-base">{children}</div>
    </section>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 marker:text-navy-500">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function nonEmpty(items: string[]): string[] {
  return items.map((s) => s.trim()).filter(Boolean);
}

/** Tentang Program, Tujuan, lalu Persyaratan & Keluaran berdampingan. Section kosong disembunyikan. */
export function ProgramSections({ program }: { program: SectionsProgram }) {
  const about = program.about?.trim() || program.summary?.trim();
  const goals = nonEmpty(program.goals);
  const requirements = nonEmpty(program.requirements);
  const outputs = nonEmpty(program.outputs);
  if (!about && goals.length === 0 && requirements.length === 0 && outputs.length === 0)
    return null;

  return (
    <div className="space-y-8">
      {about && (
        <Section title="Tentang Program">
          <p className="whitespace-pre-line">{about}</p>
        </Section>
      )}
      {goals.length > 0 && (
        <Section title="Tujuan">
          <BulletList items={goals} />
        </Section>
      )}
      {(requirements.length > 0 || outputs.length > 0) && (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          {requirements.length > 0 && (
            <Section title="Persyaratan">
              <BulletList items={requirements} />
            </Section>
          )}
          {outputs.length > 0 && (
            <Section title="Keluaran">
              <BulletList items={outputs} />
            </Section>
          )}
        </div>
      )}
    </div>
  );
}
