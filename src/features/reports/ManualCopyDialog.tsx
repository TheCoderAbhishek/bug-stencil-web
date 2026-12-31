import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';

/** For browsers that refuse to write to the clipboard. The text is ready to copy with the keyboard. */
export function ManualCopyDialog({ markdown, onClose }: { markdown: string; onClose: () => void }) {
  const { t } = useTranslation(['reports', 'common']);
  const text = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    text.current?.select();
    text.current?.scrollTo(0, 0);
  }, []);

  return (
    <Dialog
      title={t('markdown.manualTitle')}
      size="large"
      onClose={onClose}
      actions={
        <Button kind="secondary" onClick={onClose}>
          {t('common:actions.close')}
        </Button>
      }
    >
      <p>{t('markdown.manualBody')}</p>
      <textarea
        ref={text}
        data-autofocus
        readOnly
        value={markdown}
        aria-label={t('markdown.manualLabel')}
        rows={12}
        dir="ltr"
        className="w-full resize-none rounded-control border-2 border-action-primary bg-surface-sunken p-4 type-code"
      />
    </Dialog>
  );
}
