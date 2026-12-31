import { useTranslation } from 'react-i18next';
import type { Severity } from '@/shared/api/contract';
import { cx } from '@/shared/lib/cx';
import { severities } from '@/shared/lib/reportLabels';

interface SeverityBarsProps {
  severity: Severity;
  large?: boolean;
  onPlate?: boolean;
}

/** Rising bars. Always shown with the severity's name, because color alone is not enough. */
export function SeverityBars({ severity, large, onPlate }: SeverityBarsProps) {
  const level = severities.indexOf(severity);
  const heights = large ? [9, 13, 16, 20] : [6, 9, 11, 14];
  return (
    <span aria-hidden="true" className="inline-flex items-end gap-0.5">
      {heights.map((height, index) => (
        <span
          key={height}
          style={{ height }}
          className={cx(
            'w-1 rounded-[1px]',
            index <= level
              ? onPlate
                ? 'material-gold'
                : 'bg-severity-on'
              : onPlate
                ? 'bg-stencil-slot'
                : 'bg-severity-off',
          )}
        />
      ))}
    </span>
  );
}

export function SeverityLabel({ severity, className }: { severity: Severity; className?: string }) {
  const { t } = useTranslation();
  return (
    <span className={cx('inline-flex items-center gap-2 type-small font-medium', className)}>
      <SeverityBars severity={severity} />
      {t(`severity.${severity}`)}
    </span>
  );
}
