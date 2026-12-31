import type { ReactNode } from 'react';
import { calculateScore } from '@/shared/lib/score';
import { LanguageMenu, ThemeMenu } from '@/shared/ui/Header';
import { Logo } from '@/shared/ui/Logo';
import { StencilEmblem } from '@/shared/ui/StencilEmblem';
import { StencilRow } from '@/shared/ui/StencilScore';

/** Decoration only: the PRD's example report without its screenshot. */
const example = calculateScore({
  title: 'Pay button freezes',
  description: 'Cart stays open.',
  steps: ['Open cart', 'Tap Pay'],
  expected: 'Payment page opens.',
  actual: 'Button freezes.',
  hasScreenshot: false,
  environment: { browser: 'Chrome', platform: 'Android', width: 412, height: 915, confirmed: true },
  frequency: 'Always',
});

interface AccessLayoutProps {
  title: string;
  lead: string;
  notice?: ReactNode;
  children: ReactNode;
}

export function AccessLayout({ title, lead, notice, children }: AccessLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col desktop:flex-row">
      <header className="on-plate max-desktop:hairline-bottom desktop:hairline-end material-plate relative flex shrink-0 flex-col items-center px-4 pt-3 pb-16 [--pin-color:var(--surface-page)] desktop:pins desktop:sticky desktop:top-0 desktop:h-dvh desktop:min-h-[640px] desktop:w-[47%] desktop:max-w-[600px] desktop:items-stretch desktop:p-14">
        <div className="flex w-full items-center justify-between desktop:hidden">
          <Logo />
          <div className="flex gap-2">
            <LanguageMenu />
            <ThemeMenu />
          </div>
        </div>
        <div className="hidden desktop:block">
          <Logo size="large" />
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center py-8">
          <StencilEmblem className="w-33 desktop:w-[min(400px,82%,52vh)]" />
        </div>
        <div className="hidden desktop:block">
          <StencilRow earned={example.earned} />
        </div>
      </header>

      <div className="relative -mt-10 flex flex-1 flex-col px-2 pb-8 tablet:px-10 desktop:mt-0 desktop:py-4.5">
        <div className="hidden justify-end gap-2 desktop:flex">
          <LanguageMenu />
          <ThemeMenu plain />
        </div>
        <main
          id="content"
          className="mx-auto flex w-full max-w-[480px] flex-col justify-center gap-5 rounded-card bg-surface-base px-5 py-7 shadow-card desktop:max-w-[416px] desktop:flex-1 desktop:rounded-none desktop:bg-transparent desktop:p-0 desktop:shadow-none"
        >
          <div className="flex flex-col gap-2">
            <h1 className="type-h1 desktop:type-hero">{title}</h1>
            <p className="type-body text-text-muted">{lead}</p>
          </div>
          {notice}
          {children}
        </main>
      </div>
    </div>
  );
}
