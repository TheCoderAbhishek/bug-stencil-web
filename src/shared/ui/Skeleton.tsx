import { cx } from '@/shared/lib/cx';

/** Gray shape in place of content that is still loading. Pair it with a "Loading" text for screen readers. */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cx('block skeleton', className)} />;
}

export function LoadingText({ children }: { children: string }) {
  return (
    <p role="status" className="sr-only">
      {children}
    </p>
  );
}
