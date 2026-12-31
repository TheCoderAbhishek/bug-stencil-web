import { useTranslation } from 'react-i18next';
import { useIsDesktop } from '@/shared/lib/useMediaQuery';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { Button } from '@/shared/ui/Button';
import { Header } from '@/shared/ui/Header';
import { HeroPage } from '@/shared/ui/HeroPage';
import { MessageCard } from '@/shared/ui/MessageCard';
import { Skeleton } from '@/shared/ui/Skeleton';
import { StickyProgress } from './Progress';
import { ReceiptCard } from './ReceiptCard';
import { ReportForm } from './ReportForm';
import { useIntakeProject } from './useIntakeProject';
import { useReportDraft } from './useReportDraft';

const columnClass = 'mx-auto w-full max-w-[1200px] px-2 tablet:px-10';
const bugClass =
  'top-8 -right-6 size-[170px] opacity-16 desktop:top-10 desktop:right-[16%] desktop:size-[300px]';

function LoadingForm() {
  const { t } = useTranslation('intake');
  return (
    <HeroPage
      bugClass={bugClass}
      hero={
        <div className="flex flex-col gap-3 px-4 pb-6 opacity-20 tablet:px-20 desktop:pb-32">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-60" />
          <Skeleton className="h-4 w-72" />
        </div>
      }
    >
      <div className={`${columnClass} flex flex-col gap-3 py-3 desktop:-mt-24`}>
        {[0, 1].map((card) => (
          <div
            key={card}
            className="relative flex flex-col gap-4 rounded-card bg-surface-base p-5 shadow-card tablet:p-8"
          >
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-12" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-20" />
          </div>
        ))}
        <p role="status" className="px-2 type-small text-text-muted">
          {t('loading')}
        </p>
      </div>
    </HeroPage>
  );
}

function ReadyForm({ token, projectName }: { token: string; projectName: string }) {
  const { t } = useTranslation('intake');
  const desktop = useIsDesktop();
  const report = useReportDraft(token);

  if (report.receipt) {
    return (
      <div className="flex min-h-dvh flex-col">
        <Header bar />
        <main id="content" className="flex flex-1 items-center px-4 py-10">
          <ReceiptCard
            receipt={report.receipt}
            onAnother={() => {
              report.startAgain();
              window.scrollTo(0, 0);
            }}
          />
        </main>
      </div>
    );
  }

  return (
    <HeroPage
      bugClass={bugClass}
      plateClass="desktop:hairline-bottom"
      hero={
        <div className="relative mx-auto max-w-[1200px] px-4 pt-1 pb-5 tablet:px-12 desktop:px-10 desktop:pt-6 desktop:pb-32">
          <p className="type-small font-semibold text-on-header-brand">{projectName}</p>
          <h1 className="mt-1 type-h1 text-on-header tablet:type-hero">{t('title')}</h1>
          <p className="mt-1 max-w-xl type-body text-on-header">{t('lead')}</p>
        </div>
      }
    >
      {!desktop && <StickyProgress score={report.score} />}
      <div
        className={`${columnClass} relative pt-3 pb-8 tablet:pt-5 desktop:-mt-24 desktop:pt-0 desktop:pb-16`}
      >
        <ReportForm report={report} />
      </div>
    </HeroPage>
  );
}

/** The public form behind a reporting link. */
export function IntakePage({ token }: { token: string }) {
  const { t } = useTranslation(['intake', 'common']);
  const { state, retry } = useIntakeProject(token);
  usePageTitle(t(state.status === 'unavailable' ? 'unavailable.title' : 'title'));

  if (state.status === 'loading') return <LoadingForm />;
  if (state.status === 'ready') return <ReadyForm token={token} projectName={state.projectName} />;

  const unavailable = state.status === 'unavailable';
  return (
    <div className="flex min-h-dvh flex-col">
      <Header bar />
      <main id="content" className="flex flex-1 items-center px-4 py-10">
        <MessageCard
          icon={unavailable ? 'unlink' : 'wifi'}
          title={t(unavailable ? 'unavailable.title' : 'loadFailed.title')}
          action={
            !unavailable && (
              <Button icon="rotate" onClick={retry}>
                {t('common:actions.tryAgain')}
              </Button>
            )
          }
        >
          {t(unavailable ? 'unavailable.body' : 'loadFailed.body')}
        </MessageCard>
      </main>
    </div>
  );
}
