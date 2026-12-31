import {
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { Icon } from './Icon';

interface FieldText {
  label: string;
  hint?: ReactNode;
  error?: string | null;
  optional?: boolean;
  /** Keeps the label for screen readers only. */
  labelHidden?: boolean;
}

export function ErrorHint({
  id,
  children,
  className,
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p id={id} className={cx('flex items-start gap-1 type-small font-medium text-danger-text', className)}>
      <Icon name="error" className="mt-px" />
      <span>{children}</span>
    </p>
  );
}

function FieldShell({
  id,
  label,
  hint,
  error,
  optional,
  labelHidden,
  className,
  children,
}: FieldText & { id: string; className?: string; children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className={cx('flex min-w-0 flex-col gap-1', className)}>
      <div className={cx('flex items-baseline justify-between gap-2', labelHidden && 'sr-only')}>
        <label htmlFor={id} className="type-small font-semibold">
          {label}
        </label>
        {optional && <span className="type-caption text-text-muted">{t('optional')}</span>}
      </div>
      {children}
      {error ? (
        <ErrorHint id={`${id}-hint`}>{error}</ErrorHint>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="type-small text-text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function controlClass(invalid: boolean): string {
  return cx(
    'w-full min-w-0 rounded-control border bg-surface-base px-3 py-2.5 type-body text-text-primary',
    'focus:outline-2 focus:-outline-offset-1 focus:outline-action-primary',
    'disabled:border-border-subtle disabled:bg-surface-sunken disabled:text-text-muted',
    invalid ? 'border-danger-text outline-2 -outline-offset-2 outline-danger-text' : 'border-border-control',
  );
}

function describe(id: string, hint: ReactNode, error: string | null | undefined) {
  return {
    'aria-describedby': hint || error ? `${id}-hint` : undefined,
    'aria-invalid': error ? true : undefined,
  };
}

type TextFieldProps = FieldText &
  InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement>; 'data-autofocus'?: boolean };

export function TextField({
  label,
  hint,
  error,
  optional,
  labelHidden,
  className,
  id,
  ...input
}: TextFieldProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <FieldShell {...{ label, hint, error, optional, labelHidden, className }} id={fieldId}>
      <input
        {...input}
        {...describe(fieldId, hint, error)}
        id={fieldId}
        className={cx(controlClass(!!error), 'h-12')}
      />
    </FieldShell>
  );
}

export function PasswordField({ label, hint, error, className, id, ...input }: Omit<TextFieldProps, 'type'>) {
  const { t } = useTranslation();
  const generated = useId();
  const fieldId = id ?? generated;
  const [shown, setShown] = useState(false);
  const toggle = t(shown ? 'actions.hidePassword' : 'actions.showPassword');
  return (
    <FieldShell {...{ label, hint, error, className }} id={fieldId}>
      <div className="relative">
        <input
          {...input}
          {...describe(fieldId, hint, error)}
          id={fieldId}
          type={shown ? 'text' : 'password'}
          className={cx(controlClass(!!error), 'h-12 pe-12')}
        />
        <button
          type="button"
          aria-label={toggle}
          title={toggle}
          onClick={() => setShown(!shown)}
          className="absolute end-0.5 top-0.5 grid size-11 place-items-center rounded-md text-text-muted hover:text-text-primary"
        >
          <Icon name={shown ? 'eyeOff' : 'eye'} size={16} />
        </button>
      </div>
    </FieldShell>
  );
}

type TextAreaProps = FieldText & TextareaHTMLAttributes<HTMLTextAreaElement>;

export function TextArea({ label, hint, error, optional, className, id, ...input }: TextAreaProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <FieldShell {...{ label, hint, error, optional, className }} id={fieldId}>
      <textarea
        {...input}
        {...describe(fieldId, hint, error)}
        id={fieldId}
        className={cx(controlClass(!!error), 'field-sizing-content max-h-96 min-h-[84px] resize-y')}
      />
    </FieldShell>
  );
}

type SelectFieldProps = FieldText & SelectHTMLAttributes<HTMLSelectElement>;

export function SelectField({
  label,
  hint,
  error,
  optional,
  labelHidden,
  className,
  id,
  children,
  ...select
}: SelectFieldProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <FieldShell {...{ label, hint, error, optional, labelHidden, className }} id={fieldId}>
      <div className="relative">
        <select
          {...select}
          {...describe(fieldId, hint, error)}
          id={fieldId}
          className={cx(controlClass(!!error), 'h-12 appearance-none truncate pe-10')}
        >
          {children}
        </select>
        <Icon
          name="down"
          className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-text-muted"
        />
      </div>
    </FieldShell>
  );
}
