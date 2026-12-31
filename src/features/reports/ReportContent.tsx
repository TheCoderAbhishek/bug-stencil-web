import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ReportDetailDto } from '@/shared/api/contract';
import { useFormat } from '@/shared/i18n/useFormat';
import { cx } from '@/shared/lib/cx';
import { Icon, type IconName } from '@/shared/ui/Icon';
import { ReportScreenshot } from './ReportScreenshot';

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-card bg-surface-base px-4 py-6 shadow-card tablet:p-8">
      <h2 className="type-h2">{title}</h2>
      {children}
    </section>
  );
}

function Outcome({
  icon,
  title,
  tone,
  children,
}: {
  icon: IconName;
  title: string;
  tone: string;
  children: ReactNode;
}) {
  const [box, mark] =
    tone === 'danger'
      ? ['border-danger-line bg-danger-soft', 'text-danger-text']
      : ['border-success-line bg-success-soft', 'text-success-text'];
  return (
    <div className={cx('flex items-start gap-3 rounded-tile border p-5', box)}>
      <Icon name={icon} size={16} className={mark} />
      <div className="min-w-0">
        <h3 className="type-small font-semibold">{title}</h3>
        <p className="type-body whitespace-pre-line">{children}</p>
      </div>
    </div>
  );
}

function Missing() {
  const { t } = useTranslation('reports');
  return <span className="font-normal text-text-muted">{t('detail.notSupplied')}</span>;
}

/** What the reporter wrote. All of it is shown as plain text. */
export function ReportContent({ report }: { report: ReportDetailDto }) {
  const { t } = useTranslation('reports');
  return (
    <>
      <Card title={t('detail.description')}>
        <p className="type-body whitespace-pre-line">{report.description}</p>
      </Card>

      <Card title={t('detail.steps')}>
        <ol className="flex flex-col">
          {report.steps.map((step, index) => (
            <li key={index} className="group relative flex min-h-11 items-center gap-4 pb-6 last:pb-0">
              <span
                aria-hidden="true"
                className="absolute start-[21.5px] top-11 bottom-0 w-px bg-gold-line group-last:hidden"
              />
              <span
                aria-hidden="true"
                className="material-plate grid size-11 shrink-0 place-items-center self-start rounded-tile type-score text-on-header-brand"
              >
                {index + 1}
              </span>
              <span className="min-w-0 type-body font-medium">{step}</span>
            </li>
          ))}
        </ol>
        <div className="grid gap-3 tablet:grid-cols-2">
          <Outcome icon="bolt" tone="danger" title={t('detail.actual')}>
            {report.actual}
          </Outcome>
          <Outcome icon="target" tone="success" title={t('detail.expected')}>
            {report.expected ?? <Missing />}
          </Outcome>
        </div>
      </Card>

      <Card title={t('detail.screenshot')}>
        <ReportScreenshot key={report.id} report={report} />
      </Card>
    </>
  );
}

export function ReportDetails({ report }: { report: ReportDetailDto }) {
  const { t } = useTranslation(['reports', 'common']);
  const format = useFormat();
  const { browser, platform, width, height, confirmed } = report.environment;
  const hasDevice = browser !== null || platform !== null || width !== null || height !== null;

  const row = (label: string, value: ReactNode, wide = false) => (
    <div className={cx('min-w-0', wide && 'col-span-2')}>
      <dt className="type-caption text-text-muted">{label}</dt>
      <dd className="type-small font-semibold">{value ?? <Missing />}</dd>
    </div>
  );

  return (
    <section className="flex flex-col gap-5 rounded-card bg-surface-base px-4 py-6 shadow-card tablet:p-6">
      <h2 className="type-h2">{t('detail.details')}</h2>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
        {row(t('table.project'), report.projectName)}
        {row(t('detail.affectedPage'), report.pageUrl)}
        {row(t('detail.frequency'), t(`common:frequency.${report.frequency}`))}
        {row(t('detail.screen'), width !== null && height !== null ? `${width} × ${height}` : null)}
        {row(t('detail.browser'), browser)}
        {row(t('detail.platform'), platform)}
        {row(
          t('detail.device'),
          hasDevice ? t(confirmed ? 'detail.confirmed' : 'detail.notConfirmed') : null,
          true,
        )}
      </dl>
      <dl className="grid gap-y-5 border-t border-border-subtle pt-5">
        {row(
          t('detail.received'),
          <time dateTime={report.createdUtc}>{format.dateTime(report.createdUtc)}</time>,
        )}
        {row(
          t('detail.updated'),
          <time dateTime={report.updatedUtc}>{format.dateTime(report.updatedUtc)}</time>,
        )}
      </dl>
    </section>
  );
}
