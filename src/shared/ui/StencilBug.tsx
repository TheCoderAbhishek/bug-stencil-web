import type { CSSProperties } from 'react';
import { cx } from '@/shared/lib/cx';
import bug from './stencil-bug.svg';

const mask = { maskImage: `url("${bug}")`, WebkitMaskImage: `url("${bug}")` };

/** The bug emblem from Figma. Decorative, so hidden from screen readers. */
export function StencilBug({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'block shrink-0 [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]',
        className,
      )}
      style={{ ...mask, ...style }}
    />
  );
}

/** The large, faint emblem behind a plate. The parent needs "relative" and "overflow-hidden". */
export function PlateBug({ className }: { className?: string }) {
  return (
    <StencilBug
      className={cx(
        'pointer-events-none absolute origin-top-left rotate-14 bg-gold-fill rtl:scale-x-[-1]',
        className,
      )}
    />
  );
}
