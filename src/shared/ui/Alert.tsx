import type { ReactNode, Ref } from 'react';
import { cx } from '@/shared/lib/cx';
import { Icon, type IconName } from './Icon';

type Tone = 'info' | 'success' | 'warning' | 'danger';

const tones: Record<Tone, { icon: IconName; box: string; mark: string }> = {
  info: { icon: 'info', box: 'border-info-line bg-info-soft', mark: 'text-info-text' },
  success: { icon: 'ok', box: 'border-success-line bg-success-soft', mark: 'text-success-text' },
  warning: { icon: 'warning', box: 'border-gold-line bg-gold-soft', mark: 'text-gold-text' },
  danger: { icon: 'error', box: 'border-danger-line bg-danger-soft', mark: 'text-danger-text' },
};

interface AlertProps {
  tone?: Tone;
  title?: string;
  children?: ReactNode;
  /** Read out as soon as it appears. */
  announce?: boolean;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

export function Alert({ tone = 'info', title, children, announce, className, ref }: AlertProps) {
  const { icon, box, mark } = tones[tone];
  return (
    <div
      ref={ref}
      tabIndex={ref ? -1 : undefined}
      role={announce ? (tone === 'danger' || tone === 'warning' ? 'alert' : 'status') : undefined}
      className={cx('flex items-start gap-3 rounded-tile border px-4 py-3 text-text-primary', box, className)}
    >
      <Icon name={icon} size={16} className={mark} />
      <div className="flex min-w-0 flex-col gap-0.5 type-small">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div>{children}</div>}
      </div>
    </div>
  );
}
