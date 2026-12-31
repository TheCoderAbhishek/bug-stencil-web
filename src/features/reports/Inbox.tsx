import { useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { useIsDesktop } from '@/shared/lib/useMediaQuery';
import { useFormat } from '@/shared/i18n/useFormat';
import { problemText } from '@/shared/i18n/problemText';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/MessageCard';
import { LoadingText, Skeleton } from '@/shared/ui/Skeleton';
import { ReportCards, ReportTable } from './ReportList';
import { SeverityFilter } from './SeverityFilter';
import { StatusTabs, totalOf } from './StatusTabs';
import type { ReportFilters } from './useReportFilters';
import { pageSize, useReports } from './useReports';

interface InboxProps {
  filters: ReportFilters;
  setFilters: (change: Partial<ReportFilters>, options?: { replace?: boolean }) => void;
  /** Shown when the chosen project has no reports at all. */
  whenEmpty: ReactNode;
}

export function Inbox({ filters, setFilters, whenEmpty }: InboxProps) {
  const { t } = useTranslation(['reports', 'common']);
  const { t: tErrors } = useTranslation('errors');
  const format = useFormat();
  const desktop = useIsDesktop();
  const { page, problem, loading, retry } = useReports(filters, true);
  const lastPage = page ? Math.max(1, Math.ceil(page.total / pageSize)) : 1;
  const beyondLast = !loading && page !== null && filters.page > lastPage;

  useEffect(() => {
    if (beyondLast) setFilters({ page: lastPage }, { replace: true });
  }, [beyondLast, lastPage, setFilters]);

  if (problem) {
    return (
      <EmptyState
        announce
        icon="warning"
        title={t('loadFailed.title')}
        action={
          <Button icon="rotate" onClick={retry}>
            {t('common:actions.tryAgain')}
          </Button>
        }
      >
        {problemText(problem, tErrors)}
      </EmptyState>
    );
  }

  const filtered = filters.status !== null || filters.severity !== null;
  if (page && !loading && !filtered && totalOf(page.counts) === 0) return whenEmpty;

  const from = page ? (page.page - 1) * page.pageSize + 1 : 0;
  return (
    <>
      <StatusTabs
        counts={page?.counts ?? null}
        selected={filters.status}
        onSelect={(status) => setFilters({ status })}
      />
      {!desktop && (
        <SeverityFilter value={filters.severity} onChange={(severity) => setFilters({ severity })} />
      )}

      {loading && <LoadingText>{t('loading')}</LoadingText>}
      {!page || beyondLast ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex flex-col gap-3 rounded-card bg-surface-base p-5 shadow-card">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-4 w-3/5" />
            </div>
          ))}
        </div>
      ) : page.items.length === 0 ? (
        <EmptyState
          announce
          icon="filter"
          title={t('noMatches.title')}
          action={
            <Button
              kind="secondary"
              icon="close"
              onClick={() => setFilters({ status: null, severity: null })}
            >
              {t('common:actions.clearFilters')}
            </Button>
          }
        >
          {t('noMatches.body')}
        </EmptyState>
      ) : (
        <div
          aria-busy={loading}
          className={cx('flex flex-col gap-5 transition-opacity', loading && 'opacity-60')}
        >
          {desktop ? (
            <ReportTable reports={page.items} showProject={filters.projectId === null} />
          ) : (
            <ReportCards reports={page.items} />
          )}
          <nav aria-label={t('paging.label')} className="flex items-center justify-between gap-3">
            <p className="type-small text-text-muted">
              {t('paging.range', {
                from: format.number(from),
                to: format.number(from + page.items.length - 1),
                total: format.number(page.total),
              })}
            </p>
            <div className="flex gap-2">
              <Button
                kind="secondary"
                disabled={filters.page <= 1}
                onClick={() => setFilters({ page: filters.page - 1 })}
              >
                {t('paging.previous')}
              </Button>
              <Button
                kind="secondary"
                disabled={filters.page >= lastPage}
                onClick={() => setFilters({ page: filters.page + 1 })}
              >
                {t('paging.next')}
              </Button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
