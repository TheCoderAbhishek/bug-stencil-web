import { type InputHTMLAttributes, type ReactNode, useId } from 'react';
import type { Severity } from '@/shared/api/contract';
import { cx } from '@/shared/lib/cx';
import { Icon } from './Icon';
import { SeverityBars } from './Severity';

/** Group of radio buttons with a visible question. */
export function ChoiceGroup({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const hintId = useId();
  return (
    <fieldset className="flex min-w-0 flex-col gap-2" aria-describedby={hint ? hintId : undefined}>
      <legend className="mb-2 type-small font-semibold">{label}</legend>
      <div className={className}>{children}</div>
      {hint && (
        <p id={hintId} className="type-small text-text-muted" aria-live="polite">
          {hint}
        </p>
      )}
    </fieldset>
  );
}

type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { checked: boolean };

const ring =
  'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus-ring) cursor-pointer';

export function Choice({ label, checked, ...input }: RadioProps & { label: string }) {
  return (
    <label
      className={cx(
        'relative flex min-h-11 min-w-0 items-center gap-2 rounded-control border px-3 py-2.5 type-small',
        ring,
        checked
          ? 'border-action-primary bg-action-soft font-semibold inset-ring inset-ring-action-primary'
          : 'border-border-control bg-surface-base font-medium hover:bg-action-soft',
      )}
    >
      <input {...input} type="radio" checked={checked} className="sr-only" />
      <Icon
        name={checked ? 'dot' : 'radioEmpty'}
        size={16}
        className={checked ? 'text-action-text' : 'text-text-muted'}
      />
      {label}
    </label>
  );
}

export function SeverityChoice({
  severity,
  label,
  checked,
  ...input
}: RadioProps & { severity: Severity; label: string }) {
  return (
    <label
      className={cx(
        'relative flex min-w-0 flex-col gap-2 rounded-tile px-3.5 py-3 type-small font-semibold',
        ring,
        checked
          ? 'material-plate-edged text-on-header'
          : 'border border-border-control bg-surface-base hover:bg-action-soft',
      )}
    >
      <input {...input} type="radio" checked={checked} className="sr-only" />
      <span className="flex items-end justify-between">
        <SeverityBars severity={severity} large onPlate={checked} />
        <Icon
          name={checked ? 'dot' : 'radioEmpty'}
          size={16}
          className={checked ? 'text-on-header-brand' : 'text-text-muted'}
        />
      </span>
      {label}
    </label>
  );
}

export function Checkbox({
  label,
  checked,
  ...input
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: string; checked: boolean }) {
  return (
    <label className="relative flex min-h-11 cursor-pointer items-center gap-3 type-body">
      <input {...input} type="checkbox" checked={checked} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={cx(
          'grid size-6 shrink-0 place-items-center rounded-[4px] border-2',
          'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--focus-ring)',
          checked
            ? 'border-action-primary bg-action-primary text-action-on-primary'
            : 'border-border-control bg-surface-base',
        )}
      >
        {checked && <Icon name="check" />}
      </span>
      {label}
    </label>
  );
}
