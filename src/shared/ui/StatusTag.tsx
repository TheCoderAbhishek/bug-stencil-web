import { useTranslation } from 'react-i18next';
import type { ReportStatus } from '@/shared/api/contract';
import { cx } from '@/shared/lib/cx';
import { Icon, type IconName } from './Icon';

export const statusIcons: Record<ReportStatus, IconName> = {
  Open: 'dot',
  InProgress: 'half',
  Resolved: 'ok',
  Closed: 'archive',
};

const colors: Record<ReportStatus, string> = {
  Open: 'border-gold-line bg-gold-soft text-gold-text',
  InProgress: 'border-info-line bg-info-soft text-info-text',
  Resolved: 'border-success-line bg-success-soft text-success-text',
  Closed: 'border-border-subtle bg-surface-sunken text-text-muted',
};

export function StatusTag({ status }: { status: ReportStatus }) {
  const { t } = useTranslation();
  return (
    <span
      className={cx(
        'inline-flex w-fit items-center gap-1 rounded-full border px-2 py-1 type-caption font-semibold',
        colors[status],
      )}
    >
      <Icon name={statusIcons[status]} size={12} />
      {t(`status.${status}`)}
    </span>
  );
}
