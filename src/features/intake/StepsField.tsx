import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { limits } from '@/shared/lib/score';
import { cx } from '@/shared/lib/cx';
import { Button, IconButton } from '@/shared/ui/Button';
import { controlClass, ErrorHint } from '@/shared/ui/Field';
import type { FieldKey, StepRow } from './draft';

interface StepsFieldProps {
  steps: StepRow[];
  onChange: (steps: StepRow[]) => void;
  errorOf: (key: FieldKey) => string | undefined;
}

export function StepsField({ steps, onChange, errorOf }: StepsFieldProps) {
  const { t } = useTranslation('intake');
  const [message, setMessage] = useState('');
  const focusNext = useRef<number | null>(null);

  // A new row exists only after the render, so the focus moves here.
  useEffect(() => {
    if (focusNext.current === null) return;
    document.getElementById(`report-step-${focusNext.current}`)?.focus();
    focusNext.current = null;
  }, [steps]);

  function add() {
    const id = Math.max(...steps.map((step) => step.id)) + 1;
    focusNext.current = id;
    onChange([...steps, { id, text: '' }]);
    setMessage(t('steps.added', { number: steps.length + 1 }));
  }

  function remove(index: number) {
    const rest = steps.filter((_, position) => position !== index);
    focusNext.current = rest[Math.min(index, rest.length - 1)]?.id ?? null;
    onChange(rest);
    setMessage(t('steps.removed', { number: index + 1 }));
  }

  return (
    <fieldset className="flex min-w-0 flex-col" aria-describedby="steps-hint">
      <legend className="type-small font-semibold">{t('field.steps')}</legend>
      <p id="steps-hint" className="mb-1 type-small text-text-muted">
        {t('field.stepsHint')}
      </p>
      <ol className="flex flex-col gap-2">
        {steps.map((step, index) => {
          const error = errorOf(`step-${step.id}`) ?? (index === 0 ? errorOf('steps') : undefined);
          const id = `report-step-${step.id}`;
          return (
            <li key={step.id} className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="material-plate grid size-7 shrink-0 place-items-center rounded-md type-small font-semibold text-on-header-brand"
                >
                  {index + 1}
                </span>
                <input
                  id={id}
                  type="text"
                  value={step.text}
                  autoComplete="off"
                  aria-label={t('field.step', { number: index + 1 })}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${id}-hint` : undefined}
                  placeholder={index === 0 ? t('field.stepPlaceholder') : undefined}
                  onChange={(event) =>
                    onChange(
                      steps.map((row) => (row.id === step.id ? { ...row, text: event.target.value } : row)),
                    )
                  }
                  className={cx(controlClass(!!error), 'h-12 flex-1')}
                />
                {steps.length > 1 && (
                  <IconButton
                    icon="trash"
                    label={t('field.removeStep', { number: index + 1 })}
                    onClick={() => remove(index)}
                  />
                )}
              </div>
              {error && (
                <ErrorHint id={`${id}-hint`} className="ps-9">
                  {error}
                </ErrorHint>
              )}
            </li>
          );
        })}
      </ol>
      {steps.length < limits.steps.max && (
        <Button kind="ghost" icon="plus" onClick={add} className="mt-1 self-start">
          {t('field.addStep')}
        </Button>
      )}
      <p role="status" className="sr-only">
        {message}
      </p>
    </fieldset>
  );
}
