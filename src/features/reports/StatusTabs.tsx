import { useTranslation } from 'react-i18next';
import type { ReportStatus, StatusCountsDto } from '@/shared/api/contract';
import { cx } from '@/shared/lib/cx';
import { statuses } from '@/shared/lib/reportLabels';
import { useFormat } from '@/shared/i18n/useFormat';

const countOf: Record<ReportStatus, keyof StatusCountsDto> = {
  Open: 'open',
  InProgress: 'inProgress',
  Resolved: 'resolved',
  Closed: 'closed',
};

export const totalOf = (counts: StatusCountsDto) =>
  counts.open + counts.inProgress + counts.resolved + counts.closed;

interface StatusTabsProps {
  counts: StatusCountsDto | null;
  selected: ReportStatus | null;
  onSelect: (status: ReportStatus | null) => void;
}

/** Report counts that also filter the list. "All" is the sum of the four counts. */
export function StatusTabs({ counts, selected, onSelect }: StatusTabsProps) {
  const { t } = useTranslation(['reports', 'common']);
  const format = useFormat();
  return (
    <div
      role="group"
      aria-label={t('statusFilter')}
      className="on-plate material-plate-edged grid grid-cols-5 gap-1.5 rounded-card p-2 shadow-plate tablet:gap-3 tablet:p-4"
    >
      {[null, ...statuses].map((status) => {
        const active = status === selected;
        const label = status ? t(`common:status.${status}`) : t('all');
        const count = counts && (status ? counts[countOf[status]] : totalOf(counts));
        return (
          <button
            key={status ?? 'all'}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(status)}
            className={cx(
              'flex min-w-0 flex-col items-center rounded-control border border-dashed px-0.5 py-1.5 text-center hyphens-auto',
              'tablet:min-h-22 tablet:items-start tablet:rounded-tile tablet:px-4 tablet:py-3 tablet:text-start',
              active
                ? 'material-gold border-transparent text-on-gold'
                : 'border-gold-dash/60 text-on-header hover:bg-surface-header-raised',
            )}
          >
            <span className={cx('type-score tablet:type-count', !active && 'text-on-header-brand')}>
              {count === null ? '–' : format.number(count)}
            </span>
            <span className="type-caption [overflow-wrap:normal] tablet:type-small tablet:font-medium">
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
