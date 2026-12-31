import { useRef, useState, type DragEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormat } from '@/shared/i18n/useFormat';
import { cx } from '@/shared/lib/cx';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { readScreenshot, type Screenshot, type ScreenshotProblem } from './screenshot';

export const screenshotInputId = 'report-screenshot';

interface ScreenshotFieldProps {
  screenshot: Screenshot | null;
  problem: ScreenshotProblem | null;
  onChange: (screenshot: Screenshot | null, problem?: ScreenshotProblem | null) => void;
}

export function ScreenshotField({ screenshot, problem, onChange }: ScreenshotFieldProps) {
  const { t } = useTranslation('intake');
  const format = useFormat();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState('');

  async function choose(file: File | undefined) {
    if (!file) return;
    const result = await readScreenshot(file);
    if ('screenshot' in result) {
      onChange(result.screenshot);
      setMessage(t('screenshot.added'));
    } else {
      onChange(null, result.problem);
      setMessage(`${t('screenshot.rejectedTitle')}. ${t(`screenshot.${result.problem}`)}`);
    }
  }

  function remove() {
    onChange(null);
    setMessage(t('screenshot.removed'));
    input.current?.focus();
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    void choose(event.dataTransfer.files[0]);
  }

  const openPicker = () => input.current?.click();
  return (
    <div className="flex flex-col gap-2">
      <div>
        <label htmlFor={screenshotInputId} className="type-small font-semibold">
          {t('screenshot.label')}
        </label>
        <p id="screenshot-hint" className="type-small text-text-muted">
          {t('screenshot.hint')}
        </p>
      </div>

      <input
        ref={input}
        id={screenshotInputId}
        type="file"
        accept="image/png,image/jpeg"
        aria-describedby="screenshot-hint screenshot-rule"
        className="peer sr-only"
        onChange={(event) => {
          void choose(event.target.files?.[0]);
          // Choosing the same file again must also count as a change.
          event.target.value = '';
        }}
      />

      {screenshot ? (
        <div className="flex flex-col gap-3 rounded-frame border border-border-subtle bg-surface-sunken p-3 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--focus-ring) tablet:flex-row tablet:items-center">
          <a href={screenshot.previewUrl} target="_blank" rel="noreferrer" className="shrink-0 rounded-md">
            <img
              src={screenshot.previewUrl}
              alt={t('screenshot.preview')}
              className="max-h-60 w-full rounded-md border border-border-subtle bg-surface-base object-contain tablet:size-24"
            />
          </a>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 type-small font-semibold">
              <Icon name="ok" size={16} className="text-success-text" />
              {t('screenshot.added')}
            </p>
            <p className="type-small text-text-muted">
              {t('screenshot.file', { type: screenshot.type, size: format.fileSize(screenshot.file.size) })}
            </p>
          </div>
          <div className="flex gap-2">
            <Button kind="secondary" onClick={openPicker} className="flex-1">
              {t('screenshot.replace')}
            </Button>
            <Button kind="ghost" onClick={remove} className="flex-1">
              {t('screenshot.remove')}
            </Button>
          </div>
        </div>
      ) : problem ? (
        <div className="flex flex-col gap-3 rounded-frame border border-danger-line bg-danger-soft p-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--focus-ring)">
          <div className="flex items-start gap-3 type-small">
            <Icon name="error" size={16} className="text-danger-text" />
            <div>
              <p className="font-semibold">{t('screenshot.rejectedTitle')}</p>
              <p>{t(`screenshot.${problem}`)}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button kind="secondary" onClick={openPicker}>
              {t('screenshot.chooseAnother')}
            </Button>
            <Button kind="ghost" onClick={remove}>
              {t('screenshot.remove')}
            </Button>
          </div>
        </div>
      ) : (
        // Dropping a file is an extra for mouse users. The file input does the same for everybody.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
        <label
          htmlFor={screenshotInputId}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={drop}
          className={cx(
            'flex cursor-pointer flex-col items-center gap-3 rounded-frame border-2 border-dashed border-gold-border p-6 text-center',
            'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--focus-ring)',
            dragging ? 'bg-action-soft' : 'bg-gold-soft',
          )}
        >
          <span className="material-plate-edged grid size-14 place-items-center rounded-frame text-on-header-brand">
            <Icon name="image" size={24} />
          </span>
          <span className="flex flex-col">
            <span className="type-body font-semibold text-action-text">{t('screenshot.choose')}</span>
            <span id="screenshot-rule" className="type-small text-text-muted">
              {t('screenshot.rule')}
            </span>
          </span>
        </label>
      )}
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  );
}
