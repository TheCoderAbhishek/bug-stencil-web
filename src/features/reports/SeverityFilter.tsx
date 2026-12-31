import { useTranslation } from 'react-i18next';
import type { Severity } from '@/shared/api/contract';
import { severities } from '@/shared/lib/reportLabels';
import { useIsTablet } from '@/shared/lib/useMediaQuery';
import { Button, IconButton } from '@/shared/ui/Button';
import { SelectField } from '@/shared/ui/Field';
import { Menu } from '@/shared/ui/Menu';
import { SeverityLabel } from '@/shared/ui/Severity';

interface SeverityFilterProps {
  value: Severity | null;
  onChange: (severity: Severity | null) => void;
  className?: string;
}

/** A select on wide screens. On phones, the active filter and a button that opens a sheet. */
export function SeverityFilter({ value, onChange, className }: SeverityFilterProps) {
  const { t } = useTranslation(['reports', 'common']);
  const wide = useIsTablet();

  if (wide) {
    return (
      <SelectField
        label={t('common:severity.label')}
        value={value ?? ''}
        onChange={(event) => onChange(severities.find((severity) => severity === event.target.value) ?? null)}
        className={className}
      >
        <option value="">{t('allSeverities')}</option>
        {severities.map((severity) => (
          <option key={severity} value={severity}>
            {t(`common:severity.${severity}`)}
          </option>
        ))}
      </SelectField>
    );
  }

  return (
    <div className="flex min-h-11 items-center justify-between gap-2">
      {value ? (
        <span className="flex items-center rounded-control border border-action-soft-border bg-action-soft ps-3 text-action-text">
          <SeverityLabel severity={value} className="text-text-primary" />
          <IconButton icon="close" label={t('removeSeverity')} onClick={() => onChange(null)} />
        </span>
      ) : (
        <span className="ps-1 type-small text-text-muted">{t('allSeverities')}</span>
      )}
      <Menu
        title={t('common:severity.label')}
        items={[null, ...severities].map((severity) => ({
          key: severity ?? 'all',
          label: severity ? t(`common:severity.${severity}`) : t('allSeverities'),
          selected: severity === value,
          onSelect: () => onChange(severity),
        }))}
        trigger={(props) => (
          <Button {...props} kind="secondary" icon="filter">
            {t('filter')}
          </Button>
        )}
      />
    </div>
  );
}
