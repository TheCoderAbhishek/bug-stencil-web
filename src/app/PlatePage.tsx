import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Header } from '@/shared/ui/Header';

export function SkipLink() {
  const { t } = useTranslation();
  return (
    <a
      href="#content"
      className="sr-only z-50 rounded-control bg-surface-raised px-4 py-3 type-small font-semibold text-action-text shadow-popover focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
    >
      {t('actions.skipToContent')}
    </a>
  );
}

/** Page with one centered message under the header. */
export function PlatePage({ header, children }: { header?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header bar>{header}</Header>
      <main id="content" tabIndex={-1} className="flex flex-1 items-center px-4 py-10 outline-none">
        {children}
      </main>
    </div>
  );
}
