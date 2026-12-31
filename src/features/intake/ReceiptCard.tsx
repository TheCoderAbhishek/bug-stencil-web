import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { scoreBand } from '@/shared/lib/score';
import { Button } from '@/shared/ui/Button';
import { MessageCard } from '@/shared/ui/MessageCard';
import { StencilRow } from '@/shared/ui/StencilScore';
import type { Receipt } from './useReportDraft';

export function ReceiptCard({ receipt, onAnother }: { receipt: Receipt; onAnother: () => void }) {
  const { t } = useTranslation(['intake', 'common']);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    title.current?.focus();
  }, []);

  return (
    <MessageCard
      titleRef={title}
      title={t('receipt.title', { reference: receipt.reference })}
      plate={
        <div className="relative flex w-full max-w-sm flex-col items-center gap-4 text-on-header">
          <p aria-hidden="true" className="text-gold-leaf type-display">
            {receipt.reference}
          </p>
          <StencilRow earned={receipt.earned} />
          <p className="type-small font-semibold">
            {t('receipt.score', {
              score: receipt.score,
              band: t(`common:score.band.${scoreBand(receipt.score)}`),
            })}
          </p>
        </div>
      }
      action={
        <Button icon="plus" onClick={onAnother}>
          {t('receipt.another')}
        </Button>
      }
    >
      {t('receipt.body')}
    </MessageCard>
  );
}
