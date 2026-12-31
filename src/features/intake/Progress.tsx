import { useTranslation } from 'react-i18next';
import type { Score } from '@/shared/lib/score';
import { StencilColumn, StencilRow } from '@/shared/ui/StencilScore';

function useNextText({ missing }: Score) {
  const { t } = useTranslation(['intake', 'common']);
  const next = missing[0];
  return next ? t('progress.next', { item: t(`common:score.item.${next}`) }) : t('progress.complete');
}

/** Stays at the top of phones and tablets while the form scrolls. */
export function StickyProgress({ score }: { score: Score }) {
  const { t } = useTranslation(['intake', 'common']);
  const next = useNextText(score);
  return (
    <section
      aria-label={t('progress.label')}
      data-sticky-progress
      className="on-plate hairline-y sticky top-0 z-20 bg-stencil-plate"
    >
      <div className="flex flex-col gap-2 px-4 py-3 text-on-header tablet:px-12">
        <div className="flex items-baseline justify-between gap-3">
          <p className="flex items-baseline gap-2">
            <span className="text-gold-leaf type-reference">{score.points}</span>
            <span className="type-small">{t('common:score.outOf')}</span>
          </p>
          <p className="type-small font-semibold text-on-header-brand">
            {t(`common:score.band.${score.band}`)}
          </p>
        </div>
        <StencilRow earned={score.earned} />
        <p className="type-small">{next}</p>
      </div>
    </section>
  );
}

/** Beside the form on wide screens. */
export function ProgressSummary({ score }: { score: Score }) {
  const { t } = useTranslation(['intake', 'common']);
  const next = useNextText(score);
  return (
    <section
      aria-labelledby="progress-title"
      className="on-plate material-plate-edged flex flex-col gap-4 rounded-card p-6 text-on-header shadow-plate"
    >
      <h2 id="progress-title" className="type-small font-semibold">
        {t('progress.label')}
      </h2>
      <div className="flex items-end gap-3">
        <span className="text-gold-leaf type-mega">{score.points}</span>
        <span className="pb-2 type-small">
          <span className="block">{t('common:score.outOf')}</span>
          <span className="font-semibold text-on-header-brand">{t(`common:score.band.${score.band}`)}</span>
        </span>
      </div>
      <p className="type-small">{next}</p>
      <StencilColumn earned={score.earned} />
    </section>
  );
}

/** Tells screen readers about a new score. */
export function ScoreAnnouncer({ score }: { score: Score }) {
  const { t } = useTranslation('common');
  const next = useNextText(score);
  return (
    <p role="status" className="sr-only">
      {t('score.summary', { score: score.points, band: t(`score.band.${score.band}`) })}. {next}
    </p>
  );
}
