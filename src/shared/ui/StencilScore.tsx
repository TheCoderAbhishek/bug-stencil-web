import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { scoreItems, scoreWeights, type Score, type ScoreItem } from '@/shared/lib/score';
import { Icon, type IconName } from './Icon';

const icons: Record<ScoreItem, IconName> = {
  titleAndDescription: 'pen',
  steps: 'list',
  expected: 'target',
  actual: 'bolt',
  screenshot: 'image',
  environment: 'mobile',
  frequency: 'repeat',
};

/** One slot for each scoring item. A slot's width is its points, so a filled stencil is a full score. */
export function StencilRow({ earned, slim }: { earned: Score['earned']; slim?: boolean }) {
  return (
    <div aria-hidden="true" dir="ltr" className={cx('flex w-full', slim ? 'gap-0.5' : 'gap-1')}>
      {scoreItems.map((item) => {
        const filled = earned.includes(item);
        return (
          <span
            key={item}
            style={{ flex: `${scoreWeights[item]} 1 0` }}
            className={cx(
              'grid min-w-0 place-items-center overflow-hidden border border-dashed transition-colors duration-300',
              slim ? 'h-3 rounded-[3px]' : 'h-10 rounded-slot',
              filled
                ? 'material-gold border-transparent text-on-gold'
                : 'border-gold-dash bg-stencil-open text-gold-dash',
            )}
          >
            {!slim && <Icon name={icons[item]} size={item === 'frequency' ? 9.4 : 13} />}
          </span>
        );
      })}
    </div>
  );
}

const rowHeights: Record<ScoreItem, string> = {
  titleAndDescription: 'min-h-[50px]',
  steps: 'min-h-[63px]',
  expected: 'min-h-[50px]',
  actual: 'min-h-[50px]',
  screenshot: 'min-h-[50px]',
  environment: 'min-h-[43px]',
  frequency: 'min-h-[37px]',
};

export function StencilColumn({ earned }: { earned: Score['earned'] }) {
  const { t } = useTranslation();
  return (
    <ul className="flex flex-col gap-1.5">
      {scoreItems.map((item) => {
        const filled = earned.includes(item);
        return (
          <li
            key={item}
            className={cx(
              'flex items-center gap-3 rounded-md border border-dashed px-4 type-small font-semibold transition-colors duration-300',
              rowHeights[item],
              filled
                ? 'material-gold border-transparent text-on-gold'
                : 'border-gold-dash bg-stencil-open text-gold-open',
            )}
          >
            <Icon name={icons[item]} />
            <span className="min-w-0 flex-1">{t(`score.item.${item}`)}</span>
            <span className="sr-only">{t(filled ? 'score.supplied' : 'score.missing')}</span>
            {filled && <Icon name="check" size={12} />}
            <span aria-hidden="true">{scoreWeights[item]}</span>
            <span className="sr-only">{t('score.points', { count: scoreWeights[item] })}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Thin bar beside a score in a list. */
export function ScoreMeter({ score, className }: { score: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx('block h-[5px] overflow-hidden rounded-full bg-severity-off', className)}
    >
      <span className="block h-full rounded-full bg-gold-border" style={{ width: `${score}%` }} />
    </span>
  );
}
