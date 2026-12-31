import type { ReactNode } from 'react';
import { cx } from '@/shared/lib/cx';
import { Header } from './Header';
import { PlateBug } from './StencilBug';

interface HeroPageProps {
  /** Controls after the language and theme buttons. */
  headerExtra?: ReactNode;
  /** What stands on the plate, usually the page title. */
  hero: ReactNode;
  /** Position and size of the emblem behind the title. */
  bugClass: string;
  plateClass?: string;
  children: ReactNode;
}

/**
 * A page that starts with a plate. The header lies on top of the plate instead of inside it, so the title and its
 * actions belong to the main content for people who jump there.
 */
export function HeroPage({
  headerExtra,
  hero,
  bugClass,
  plateClass = 'hairline-bottom',
  children,
}: HeroPageProps) {
  return (
    <div className="relative min-h-dvh">
      <Header overlay>{headerExtra}</Header>
      <main id="content" tabIndex={-1} className="outline-none">
        <div className={cx('on-plate material-plate relative pt-16 tablet:pt-20', plateClass)}>
          <span className="pointer-events-none absolute inset-0 overflow-hidden">
            <PlateBug className={bugClass} />
          </span>
          {hero}
        </div>
        {children}
      </main>
    </div>
  );
}
