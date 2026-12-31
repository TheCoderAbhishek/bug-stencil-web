import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ReportDetailDto } from '@/shared/api/contract';
import { Button } from '@/shared/ui/Button';

/** The image comes from the owner's private route, never from a public address. */
export function ReportScreenshot({ report }: { report: ReportDetailDto }) {
  const { t } = useTranslation(['reports', 'common']);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const url = `/api/reports/${encodeURIComponent(report.id)}/image`;

  if (!report.hasScreenshot) return <p className="type-body text-text-muted">{t('detail.notSupplied')}</p>;

  if (failed) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3 rounded-frame bg-surface-sunken p-5">
        <p className="type-body">{t('detail.screenshotFailed')}</p>
        <Button
          kind="secondary"
          icon="rotate"
          onClick={() => {
            setAttempt(attempt + 1);
            setFailed(false);
          }}
        >
          {t('common:actions.tryAgain')}
        </Button>
      </div>
    );
  }

  return (
    <div className="on-plate pins material-plate-edged relative flex justify-center rounded-frame px-8 py-10 tablet:px-12">
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        title={t('detail.screenshotOpen')}
        className="relative z-10 rounded-[4px]"
      >
        <img
          key={attempt}
          src={attempt === 0 ? url : `${url}?retry=${attempt}`}
          alt={t('detail.screenshotAlt', { reference: report.reference })}
          onError={() => setFailed(true)}
          className="max-h-[640px] min-h-24 min-w-24 rounded-[4px] object-contain"
        />
      </a>
    </div>
  );
}
