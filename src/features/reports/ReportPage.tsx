import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import type { ReportDetailDto, ReportStatus } from '@/shared/api/contract';
import { toProblem } from '@/shared/api/problem';
import { problemText } from '@/shared/i18n/problemText';
import { copyText } from '@/shared/lib/clipboard';
import { calculateScore, scoreBand } from '@/shared/lib/score';
import { useIsDesktop } from '@/shared/lib/useMediaQuery';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { Alert } from '@/shared/ui/Alert';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Header } from '@/shared/ui/Header';
import { HeroPage } from '@/shared/ui/HeroPage';
import { Icon } from '@/shared/ui/Icon';
import { Menu } from '@/shared/ui/Menu';
import { MessageCard } from '@/shared/ui/MessageCard';
import { SeverityLabel } from '@/shared/ui/Severity';
import { LoadingText, Skeleton } from '@/shared/ui/Skeleton';
import { statusIcons, StatusTag } from '@/shared/ui/StatusTag';
import { StencilColumn, StencilRow } from '@/shared/ui/StencilScore';
import { useToast } from '@/shared/ui/toast';
import { ManualCopyDialog } from './ManualCopyDialog';
import { toMarkdown } from './markdown';
import { ReportContent, ReportDetails } from './ReportContent';
import { nextStatuses } from './statusTransitions';
import { useReport } from './useReport';

/** The inbox address that a report was opened from, so "All reports" keeps its filters. */
function useInboxPath(): string {
  const state: unknown = useLocation().state;
  const search = typeof state === 'object' && state !== null && 'inbox' in state ? state.inbox : '';
  return typeof search === 'string' && search.startsWith('?') ? `/app${search}` : '/app';
}

const earnedItems = (report: ReportDetailDto) => calculateScore(report).earned;

/** The plate with the way back, and everything below it. */
function ReportFrame({
  headerExtra,
  hero,
  children,
}: {
  headerExtra: ReactNode;
  hero: ReactNode;
  children: ReactNode;
}) {
  const { t } = useTranslation('reports');
  const inbox = useInboxPath();
  return (
    <HeroPage
      headerExtra={headerExtra}
      bugClass="top-14 -right-8 size-[180px] opacity-14 tablet:top-10 tablet:right-[4%] tablet:size-[300px] desktop:right-[26%] desktop:size-[340px]"
      hero={
        <div className="relative mx-auto flex max-w-[1280px] flex-col gap-3 px-4 pb-16 tablet:px-10 desktop:pb-22">
          <Link
            to={inbox}
            className="-ms-1 inline-flex min-h-11 items-center gap-2 self-start rounded-md px-1 type-small font-semibold text-on-header-brand hover:underline"
          >
            <Icon name="left" size={12} className="rtl:rotate-180" />
            {t('detail.back')}
          </Link>
          {hero}
        </div>
      }
    >
      {children}
    </HeroPage>
  );
}

function LoadedReport({
  report,
  headerExtra,
  changeStatus,
}: {
  report: ReportDetailDto;
  headerExtra: ReactNode;
  changeStatus: ReturnType<typeof useReport>['changeStatus'];
}) {
  const { t } = useTranslation(['reports', 'common']);
  const { t: tErrors } = useTranslation('errors');
  const toast = useToast();
  const desktop = useIsDesktop();
  const [moving, setMoving] = useState(false);
  const [notice, setNotice] = useState<'conflict' | { failure: string } | null>(null);
  const [manualText, setManualText] = useState<string | null>(null);
  const earned = earnedItems(report);
  const band = t(`common:score.band.${scoreBand(report.score)}`);
  usePageTitle(`${report.reference} ${report.title}`);

  async function move(status: ReportStatus) {
    setMoving(true);
    setNotice(null);
    try {
      const result = await changeStatus(report, status);
      if (result === 'conflict') setNotice('conflict');
      else toast(t('statusChanged', { status: t(`common:status.${status}`) }));
    } catch (error) {
      setNotice({ failure: problemText(toProblem(error), tErrors) });
    } finally {
      setMoving(false);
    }
  }

  async function copy() {
    const markdown = toMarkdown(report, window.location.origin);
    if (await copyText(markdown)) toast(t('markdown.copied'));
    else setManualText(markdown);
  }

  return (
    <>
      <ReportFrame
        headerExtra={headerExtra}
        hero={
          <>
            <h1 className="flex flex-col gap-1">
              <span className="text-gold-leaf self-start type-display tablet:type-mega">
                {report.reference}
              </span>
              <span className="type-h1 text-on-header tablet:type-hero">{report.title}</span>
            </h1>
            <div className="flex flex-col gap-4 desktop:flex-row desktop:items-end desktop:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <StatusTag status={report.status} />
                <span className="rounded-full border border-border-subtle bg-surface-base px-2 py-0.5 text-text-primary">
                  <SeverityLabel severity={report.severity} className="type-caption! font-semibold!" />
                </span>
              </div>
              {!desktop && (
                <div className="flex items-center gap-3">
                  <span className="text-gold-leaf shrink-0 type-score">{report.score}</span>
                  <StencilRow earned={earned} slim />
                  <span className="shrink-0 type-small font-semibold text-on-header-brand">{band}</span>
                </div>
              )}
              <div className="flex shrink-0 flex-col-reverse gap-2 tablet:flex-row">
                <Menu
                  title={t('detail.moveFrom', { status: t(`common:status.${report.status}`) })}
                  showTitle
                  items={nextStatuses[report.status].map((status) => ({
                    key: status,
                    label: t(`common:status.${status}`),
                    icon: statusIcons[status],
                    onSelect: () => void move(status),
                  }))}
                  trigger={(props) => (
                    <Button {...props} kind="plate" icon="down" loading={moving} className="w-full">
                      {t('detail.changeStatus')}
                    </Button>
                  )}
                />
                <Button kind="gold" icon="copy" onClick={() => void copy()}>
                  {t('detail.copyMarkdown')}
                </Button>
              </div>
            </div>
          </>
        }
      >
        <div className="relative mx-auto -mt-12 flex max-w-[1280px] flex-col gap-3 px-2 pb-10 tablet:gap-6 tablet:px-10 desktop:-mt-16 desktop:flex-row desktop:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-3 tablet:gap-6">
            {notice && (
              <Alert
                tone={notice === 'conflict' ? 'warning' : 'danger'}
                announce
                title={notice === 'conflict' ? t('conflict.title') : undefined}
                className="shadow-card"
              >
                {notice === 'conflict'
                  ? t('conflict.body', { status: t(`common:status.${report.status}`) })
                  : notice.failure}
              </Alert>
            )}
            <ReportContent report={report} />
          </div>
          <aside className="flex flex-col gap-3 tablet:gap-6 desktop:w-[352px] desktop:shrink-0">
            <section
              aria-label={t('detail.score')}
              className="on-plate material-plate-edged flex flex-col gap-5 rounded-card p-6 text-on-header shadow-plate"
            >
              <div className="flex items-end gap-3">
                <span className="text-gold-leaf type-mega">{report.score}</span>
                <span className="pb-2 type-small">
                  <span className="block">{t('common:score.outOf')}</span>
                  <span className="font-semibold text-on-header-brand">{band}</span>
                </span>
              </div>
              <StencilColumn earned={earned} />
            </section>
            <ReportDetails report={report} />
          </aside>
        </div>
      </ReportFrame>

      {manualText !== null && <ManualCopyDialog markdown={manualText} onClose={() => setManualText(null)} />}
    </>
  );
}

export function ReportPage({ id, headerExtra }: { id: string; headerExtra: ReactNode }) {
  const { t } = useTranslation(['reports', 'common']);
  const { t: tErrors } = useTranslation('errors');
  const inbox = useInboxPath();
  const { state, retry, changeStatus } = useReport(id);
  const missing = state.status === 'failed' && (state.problem.status === 404 || state.problem.status === 400);
  usePageTitle(state.status === 'failed' ? t(missing ? 'notFound.title' : 'loadFailed.one') : null);

  if (state.status === 'ready') {
    return <LoadedReport report={state.report} headerExtra={headerExtra} changeStatus={changeStatus} />;
  }

  if (state.status === 'loading') {
    return (
      <ReportFrame
        headerExtra={headerExtra}
        hero={
          <>
            <LoadingText>{t('common:loading')}</LoadingText>
            <div className="flex flex-col gap-3 opacity-20">
              <Skeleton className="h-14 w-56" />
              <Skeleton className="h-9 w-4/5 max-w-md" />
              <Skeleton className="h-6 w-36" />
            </div>
          </>
        }
      >
        <div className="relative mx-auto -mt-12 flex max-w-[1280px] flex-col gap-3 px-2 tablet:px-10">
          {[0, 1].map((card) => (
            <div key={card} className="flex flex-col gap-4 rounded-card bg-surface-base p-8 shadow-card">
              <Skeleton className="h-7 w-40" />
              <Skeleton className="h-4" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      </ReportFrame>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Header bar>{headerExtra}</Header>
      <main id="content" className="flex flex-1 items-center px-4 py-10">
        <MessageCard
          icon={missing ? 'unlink' : state.problem.code === 'network' ? 'wifi' : 'warning'}
          title={t(missing ? 'notFound.title' : 'loadFailed.one')}
          action={
            missing ? (
              <ButtonLink to={inbox}>{t('common:actions.goToReports')}</ButtonLink>
            ) : (
              <Button icon="rotate" onClick={retry}>
                {t('common:actions.tryAgain')}
              </Button>
            )
          }
        >
          {missing ? t('notFound.body') : problemText(state.problem, tErrors)}
        </MessageCard>
      </main>
    </div>
  );
}
