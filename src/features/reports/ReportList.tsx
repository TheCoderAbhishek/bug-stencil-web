import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import type { ReportListItemDto } from '@/shared/api/contract';
import { useFormat } from '@/shared/i18n/useFormat';
import { cx } from '@/shared/lib/cx';
import { SeverityLabel } from '@/shared/ui/Severity';
import { StatusTag } from '@/shared/ui/StatusTag';
import { ScoreMeter } from '@/shared/ui/StencilScore';

interface ReportListProps {
  reports: ReportListItemDto[];
  /** Off when the list shows a single project. */
  showProject: boolean;
}

/** The link covers the whole row or card, and screen readers hear one link. */
function ReferenceLink({ report }: { report: ReportListItemDto }) {
  const { search } = useLocation();
  return (
    <Link
      to={`/app/reports/${report.id}`}
      state={{ inbox: search }}
      className="type-row whitespace-nowrap text-action-text after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-(--focus-ring)"
    >
      {report.reference}
    </Link>
  );
}

export function ReportTable({ reports, showProject }: ReportListProps) {
  const { t } = useTranslation(['reports', 'common']);
  const format = useFormat();
  const cell = 'px-2 py-2.5 first:ps-5 last:pe-5 align-middle';
  const head = 'px-2 py-3.5 first:ps-5 last:pe-5 text-start type-caption text-text-muted';
  // Between 1024 and 1280 px the project moves under the title.
  const projectColumn = showProject ? 'w-36 max-[80rem]:hidden' : 'hidden';
  return (
    <div className="overflow-hidden rounded-card bg-surface-base shadow-card">
      <table className="w-full table-fixed border-collapse">
        <caption className="sr-only">{t('table.caption')}</caption>
        <thead className="bg-surface-sunken">
          <tr>
            <th scope="col" className={cx(head, 'w-26')}>
              {t('table.reference')}
            </th>
            <th scope="col" className={head}>
              {t('table.title')}
            </th>
            <th scope="col" className={cx(head, projectColumn)}>
              {t('table.project')}
            </th>
            <th scope="col" className={cx(head, 'w-26')}>
              {t('common:severity.label')}
            </th>
            <th scope="col" className={cx(head, 'w-34')}>
              {t('common:status.label')}
            </th>
            <th scope="col" className={cx(head, 'w-18')}>
              {t('table.score')}
            </th>
            <th scope="col" className={cx(head, 'w-30 min-[80rem]:w-46')}>
              {t('table.received')}
            </th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr key={report.id} className="relative h-16 border-t border-border-subtle hover:bg-action-soft">
              <td className={cell}>
                <ReferenceLink report={report} />
              </td>
              <td className={cx(cell, 'type-small font-semibold')}>
                <span className="line-clamp-3">{report.title}</span>
                {showProject && (
                  <span className="block truncate font-normal text-text-muted min-[80rem]:hidden">
                    {report.projectName}
                  </span>
                )}
              </td>
              <td className={cx(cell, projectColumn, 'type-small text-text-muted')}>
                <span className="line-clamp-2">{report.projectName}</span>
              </td>
              <td className={cell}>
                <SeverityLabel severity={report.severity} />
              </td>
              <td className={cell}>
                <StatusTag status={report.status} />
              </td>
              <td className={cell}>
                <span className="block w-13">
                  <span className="type-row text-gold-text">{report.score}</span>
                  <ScoreMeter score={report.score} />
                </span>
              </td>
              <td className={cx(cell, 'type-small text-text-muted')}>
                <time dateTime={report.createdUtc}>{format.dateTime(report.createdUtc)}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ReportCards({ reports }: Pick<ReportListProps, 'reports'>) {
  const { t } = useTranslation(['reports', 'common']);
  const format = useFormat();
  return (
    <ul aria-label={t('table.caption')} className="flex flex-col gap-3 tablet:gap-4">
      {reports.map((report) => (
        <li
          key={report.id}
          className="relative flex flex-col gap-3 rounded-card bg-surface-base p-4 shadow-card hover:bg-action-soft"
        >
          <div className="flex items-center justify-between gap-3">
            <ReferenceLink report={report} />
            <StatusTag status={report.status} />
          </div>
          <div className="type-small">
            <p className="type-body font-semibold">{report.title}</p>
            <p className="text-text-muted">{report.projectName}</p>
          </div>
          <div className="flex items-center gap-4">
            <SeverityLabel severity={report.severity} />
            <span className="flex items-center gap-2">
              <span className="sr-only">{t('table.score')}</span>
              <span className="type-row text-gold-text">{report.score}</span>
              <ScoreMeter score={report.score} className="w-16" />
            </span>
          </div>
          <time dateTime={report.createdUtc} className="type-small text-text-muted">
            {format.dateTime(report.createdUtc)}
          </time>
        </li>
      ))}
    </ul>
  );
}
