import type { ReactNode, Ref } from 'react';
import { cx } from '@/shared/lib/cx';
import { Icon, type IconName } from './Icon';
import { PlateBug } from './StencilBug';

/** Rounded gold tile with a large icon, used on plates. */
function PlateIcon({ icon }: { icon: IconName }) {
  return (
    <span className="material-gold relative grid size-18 place-items-center rounded-[19px] text-on-gold tablet:size-22 tablet:rounded-sheet">
      <Icon name={icon} size={34} />
    </span>
  );
}

interface MessageCardProps {
  icon?: IconName;
  /** Replaces the icon on the plate. */
  plate?: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  titleRef?: Ref<HTMLHeadingElement>;
}

/** A full-page message: receipt, dead link or error. */
export function MessageCard({ icon, plate, title, children, action, titleRef }: MessageCardProps) {
  return (
    <article className="page-enter mx-auto w-full max-w-[560px] overflow-hidden rounded-sheet bg-surface-base shadow-plate">
      <div
        className={cx(
          'pins material-plate relative flex min-h-42 flex-col items-center justify-center overflow-hidden tablet:min-h-50',
          plate ? 'px-8 py-10' : 'p-8',
        )}
      >
        <PlateBug className="-top-8 right-0 size-[240px] opacity-12" />
        {plate ?? (icon && <PlateIcon icon={icon} />)}
      </div>
      <div className="flex flex-col items-center gap-3 px-6 pt-8 pb-8 text-center tablet:px-12 tablet:pb-10">
        <h1 ref={titleRef} tabIndex={titleRef ? -1 : undefined} className="type-h1 outline-none">
          {title}
        </h1>
        {children && <div className="type-body text-text-muted">{children}</div>}
        {action && <div className="mt-3 flex w-full justify-center *:w-full tablet:*:w-auto">{action}</div>}
      </div>
    </article>
  );
}

export function EmptyState({
  icon,
  title,
  children,
  action,
  announce,
}: {
  icon: IconName;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  announce?: boolean;
}) {
  return (
    <div
      role={announce ? 'status' : undefined}
      className="flex flex-col items-center gap-4 rounded-card bg-surface-base px-6 py-12 text-center shadow-card"
    >
      <span className="grid size-[102px] place-items-center rounded-[28px] border-2 border-dashed border-gold-border">
        <span className="material-plate grid size-18 place-items-center rounded-card text-on-header-brand">
          <Icon name={icon} size={28} />
        </span>
      </span>
      <div className="flex max-w-md flex-col gap-1">
        <h2 className="type-h2">{title}</h2>
        {children && <p className="type-body text-text-muted">{children}</p>}
      </div>
      {action}
    </div>
  );
}
