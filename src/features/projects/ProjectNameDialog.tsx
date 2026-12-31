import { useRef, useState, type SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toProblem } from '@/shared/api/problem';
import { problemText } from '@/shared/i18n/problemText';
import { limits } from '@/shared/lib/score';
import { Alert } from '@/shared/ui/Alert';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { TextField } from '@/shared/ui/Field';

interface ProjectNameDialogProps {
  mode: 'create' | 'rename';
  initialName?: string;
  onSave: (name: string) => Promise<void>;
  onClose: () => void;
}

export function ProjectNameDialog({ mode, initialName = '', onSave, onClose }: ProjectNameDialogProps) {
  const { t } = useTranslation(['projects', 'common']);
  const { t: tErrors } = useTranslation('errors');
  const formId = 'project-name';
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (saving) return;
    const trimmed = name.trim();
    const invalid =
      trimmed === ''
        ? t('dialog.nameRequired')
        : trimmed.length > limits.projectName.max
          ? t('dialog.nameLong')
          : null;
    setError(invalid);
    setFailure(null);
    if (invalid) {
      input.current?.focus();
      return;
    }

    setSaving(true);
    try {
      await onSave(trimmed);
      onClose();
    } catch (problem) {
      setFailure(problemText(toProblem(problem), tErrors));
      setSaving(false);
    }
  }

  return (
    <Dialog
      title={t(mode === 'create' ? 'create' : 'rename')}
      onClose={onClose}
      actions={
        <>
          <Button type="submit" form={formId} loading={saving}>
            {t(mode === 'create' ? 'create' : 'dialog.saveName')}
          </Button>
          <Button kind="secondary" onClick={onClose}>
            {t('common:actions.cancel')}
          </Button>
        </>
      }
    >
      {mode === 'create' && <p className="text-text-muted">{t('dialog.createLead')}</p>}
      {failure && (
        <Alert tone="danger" announce>
          {failure}
        </Alert>
      )}
      <form id={formId} noValidate onSubmit={(event) => void submit(event)}>
        <TextField
          ref={input}
          data-autofocus
          label={t('dialog.name')}
          hint={t('dialog.nameHint')}
          placeholder={t('dialog.namePlaceholder')}
          autoComplete="off"
          required
          value={name}
          error={error}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
        />
      </form>
    </Dialog>
  );
}
