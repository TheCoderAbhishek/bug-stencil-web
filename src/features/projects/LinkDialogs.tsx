import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toProblem } from '@/shared/api/problem';
import { problemText } from '@/shared/i18n/problemText';
import { Alert } from '@/shared/ui/Alert';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';

type LinkQuestion = 'rotate' | 'disable' | 'lost';

const texts = {
  rotate: {
    title: 'dialog.rotateTitle',
    body: 'dialog.rotateBody',
    action: 'link.rotateLink',
    icon: 'rotate',
  },
  disable: {
    title: 'dialog.disableTitle',
    body: 'dialog.disableBody',
    action: 'link.disableLink',
    icon: 'ban',
  },
  lost: { title: 'dialog.lostTitle', body: 'dialog.lostBody', action: 'link.rotateLink', icon: 'rotate' },
} as const;

interface LinkConfirmDialogProps {
  question: LinkQuestion;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

/** Asks before a working link stops working. */
export function LinkConfirmDialog({ question, onConfirm, onClose }: LinkConfirmDialogProps) {
  const { t } = useTranslation(['projects', 'common']);
  const { t: tErrors } = useTranslation('errors');
  const [working, setWorking] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const text = texts[question];

  async function confirm() {
    setWorking(true);
    setFailure(null);
    try {
      await onConfirm();
      onClose();
    } catch (error) {
      setFailure(problemText(toProblem(error), tErrors));
      setWorking(false);
    }
  }

  return (
    <Dialog
      title={t(text.title)}
      size="medium"
      onClose={onClose}
      actions={
        <>
          <Button kind="danger" icon={text.icon} loading={working} onClick={() => void confirm()}>
            {t(text.action)}
          </Button>
          <Button kind="secondary" onClick={onClose}>
            {t('common:actions.cancel')}
          </Button>
        </>
      }
    >
      {failure && (
        <Alert tone="danger" announce>
          {failure}
        </Alert>
      )}
      <p>{t(text.body)}</p>
    </Dialog>
  );
}

/** For browsers that refuse to write to the clipboard. */
export function CopyLinkDialog({ url, onClose }: { url: string; onClose: () => void }) {
  const { t } = useTranslation(['projects', 'common']);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.select();
  }, []);

  return (
    <Dialog
      title={t('dialog.copyTitle')}
      size="medium"
      onClose={onClose}
      actions={
        <Button kind="secondary" onClick={onClose}>
          {t('common:actions.close')}
        </Button>
      }
    >
      <p>{t('dialog.copyBody')}</p>
      <input
        ref={input}
        data-autofocus
        readOnly
        value={url}
        aria-label={t('link.label')}
        dir="ltr"
        className="w-full rounded-control border border-border-control bg-surface-sunken p-3 type-code"
      />
    </Dialog>
  );
}
