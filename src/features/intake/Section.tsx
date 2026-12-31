import type { ReactNode } from 'react';
import { cx } from '@/shared/lib/cx';
import { PlateBug } from '@/shared/ui/StencilBug';

interface SectionProps {
  number: number;
  title: string;
  /** The last section is a plate with the Send button. */
  plate?: boolean;
  children: ReactNode;
}

export function Section({ number, title, plate, children }: SectionProps) {
  const headingId = `section-${number}`;
  return (
    <section
      aria-labelledby={headingId}
      className={cx(
        'relative flex flex-col gap-5 rounded-card px-4 py-5 tablet:gap-6 tablet:p-8',
        plate ? 'on-plate material-plate-edged text-on-header shadow-plate' : 'bg-surface-base shadow-card',
      )}
    >
      {plate && (
        <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-card">
          <PlateBug className="-top-8 -right-2 size-[150px] opacity-16" />
        </span>
      )}
      <div className="relative flex items-center gap-4">
        <span
          aria-hidden="true"
          className={cx(
            'grid size-11 shrink-0 place-items-center rounded-tile type-score',
            plate ? 'material-gold text-on-gold' : 'material-plate text-on-header-brand',
          )}
        >
          {number}
        </span>
        <h2 id={headingId} className="type-h2">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}
