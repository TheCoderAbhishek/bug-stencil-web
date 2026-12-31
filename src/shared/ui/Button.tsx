import type { ButtonHTMLAttributes, Ref } from 'react';
import { Link, type LinkProps } from 'react-router';
import { cx } from '@/shared/lib/cx';
import { Icon, type IconName } from './Icon';

export type ButtonKind = 'primary' | 'secondary' | 'ghost' | 'gold' | 'plate' | 'danger';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-control border py-2.5 text-center type-small font-semibold transition-colors';
const kinds: Record<ButtonKind, string> = {
  primary:
    'border-transparent bg-action-primary px-4 text-action-on-primary enabled:hover:bg-action-primary-hover',
  secondary:
    'border-border-control bg-surface-base px-4 text-action-text enabled:hover:border-action-primary enabled:hover:bg-action-soft',
  ghost: 'border-transparent px-3 text-action-text enabled:hover:bg-action-soft',
  gold: 'material-gold border-0 px-4 text-on-gold enabled:hover:brightness-105',
  plate: 'border-gold-border px-4 text-on-header-brand enabled:hover:bg-surface-header-raised',
  danger: 'border-transparent bg-danger-solid px-4 text-action-on-primary enabled:hover:brightness-110',
};
const disabledKinds: Record<ButtonKind, string> = {
  primary: 'border-transparent bg-action-disabled px-4 text-action-on-disabled',
  secondary: 'border-border-subtle bg-surface-base px-4 text-action-on-disabled',
  ghost: 'border-transparent px-3 text-action-on-disabled',
  gold: 'border-transparent bg-action-disabled px-4 text-action-on-disabled',
  plate: 'border-border-header px-4 text-on-header',
  danger: 'border-transparent bg-action-disabled px-4 text-action-on-disabled',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  kind?: ButtonKind;
  icon?: IconName;
  /** Shows a spinner and ignores clicks. The button keeps its focus. */
  loading?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  kind = 'primary',
  icon,
  loading = false,
  className,
  children,
  onClick,
  type = 'button',
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      aria-disabled={loading || undefined}
      onClick={(event) => {
        if (loading) event.preventDefault();
        else onClick?.(event);
      }}
      className={cx(
        base,
        disabled ? disabledKinds[kind] : kinds[kind],
        loading && 'cursor-progress',
        className,
      )}
    >
      {loading ? <Icon name="spinner" spin /> : icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

interface ButtonLinkProps extends LinkProps {
  kind?: ButtonKind;
  icon?: IconName;
}

export function ButtonLink({ kind = 'primary', icon, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link {...rest} className={cx(base, kinds[kind].replaceAll('enabled:', ''), className)}>
      {icon && <Icon name={icon} />}
      {children}
    </Link>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
  kind?: 'default' | 'outline' | 'header' | 'bare';
  ref?: Ref<HTMLButtonElement>;
}

const iconKinds = {
  default: 'text-text-muted hover:bg-action-soft',
  outline: 'border border-border-control bg-surface-base text-action-text hover:bg-action-soft',
  header: 'bg-surface-header-raised text-on-header hover:brightness-125',
  bare: 'text-on-header hover:bg-surface-header-raised',
};

export function IconButton({
  icon,
  label,
  kind = 'default',
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      aria-label={label}
      title={label}
      className={cx(
        'grid size-11 shrink-0 place-items-center rounded-md transition',
        iconKinds[kind],
        className,
      )}
    >
      <Icon name={icon} size={16} />
    </button>
  );
}
