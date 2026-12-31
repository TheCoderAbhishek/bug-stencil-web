import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { useIsTablet } from '@/shared/lib/useMediaQuery';
import { Button } from './Button';
import { Sheet } from './Dialog';
import { Icon, type IconName } from './Icon';

export interface MenuItem {
  key: string;
  label: string;
  icon?: IconName;
  /** Set on every item of a menu that picks one of several values. */
  selected?: boolean;
  danger?: boolean;
  onSelect: () => void;
}

export interface MenuTrigger {
  'aria-haspopup': 'menu' | 'dialog';
  'aria-expanded': boolean;
  'aria-controls': string | undefined;
  onClick: () => void;
}

interface MenuProps {
  /** Heading of the phone sheet and name of the menu. */
  title: string;
  items: MenuItem[];
  /** Information above the items. */
  intro?: ReactNode;
  /** Shown above the items of the desktop menu too, not only in the sheet. */
  showTitle?: boolean;
  /** Extra items that only the phone sheet has. */
  sheetExtra?: ReactNode;
  trigger: (props: MenuTrigger) => ReactNode;
  className?: string;
}

const itemClass = (item: MenuItem) =>
  cx(
    'flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2.5 text-start type-small hover:bg-action-soft focus:bg-action-soft',
    item.selected ? 'font-semibold' : 'font-medium',
    item.danger && 'text-danger-text',
  );

function ItemContent({ item }: { item: MenuItem }) {
  return (
    <>
      {item.icon && (
        <Icon
          name={item.icon}
          size={16}
          className={item.danger ? '' : item.selected ? 'text-action-text' : 'text-text-muted'}
        />
      )}
      <span className="min-w-0 flex-1">{item.label}</span>
      {item.selected && <Icon name="check" className="text-action-text" />}
    </>
  );
}

/** A menu below its button on wide screens, and a bottom sheet on phones. */
export function Menu({ title, items, intro, showTitle, sheetExtra, trigger, className }: MenuProps) {
  const { t } = useTranslation();
  const wide = useIsTablet();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);
  const popover = useRef<HTMLDivElement>(null);

  const buttons = () =>
    Array.from(popover.current?.querySelectorAll<HTMLButtonElement>('[role^=menuitem]') ?? []);

  function closeAndReturn() {
    setOpen(false);
    root.current?.querySelector<HTMLButtonElement>('button')?.focus();
  }

  useEffect(() => {
    if (!open || !wide) return;
    const all = buttons();
    (all.find((button) => button.getAttribute('aria-checked') === 'true') ?? all[0])?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, wide]);

  function onKeyDown(event: KeyboardEvent) {
    const all = buttons();
    const current = all.indexOf(document.activeElement as HTMLButtonElement);
    const targets: Record<string, number> = {
      ArrowDown: (current + 1) % all.length,
      ArrowUp: (current - 1 + all.length) % all.length,
      Home: 0,
      End: all.length - 1,
    };
    const target = targets[event.key];
    if (target !== undefined) {
      event.preventDefault();
      all[target]?.focus();
    } else if (event.key === 'Escape') {
      event.stopPropagation();
      closeAndReturn();
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  }

  function select(item: MenuItem) {
    closeAndReturn();
    item.onSelect();
  }

  return (
    <div ref={root} className={cx('relative', className)}>
      {trigger({
        'aria-haspopup': wide ? 'menu' : 'dialog',
        'aria-expanded': open,
        'aria-controls': open && wide ? menuId : undefined,
        onClick: () => setOpen(!open),
      })}

      {open && wide && (
        <div
          ref={popover}
          className="page-enter absolute end-0 top-full z-30 mt-2 w-max max-w-80 min-w-56 rounded-frame border border-border-subtle bg-surface-raised p-2 text-text-primary shadow-popover"
        >
          {intro}
          {showTitle && <p className="px-3 py-2 type-caption text-text-muted">{title}</p>}
          <div id={menuId} role="menu" tabIndex={-1} aria-label={title} onKeyDown={onKeyDown}>
            {items.map((item) => (
              <button
                key={item.key}
                type="button"
                tabIndex={-1}
                role={item.selected === undefined ? 'menuitem' : 'menuitemradio'}
                aria-checked={item.selected}
                onClick={() => select(item)}
                className={itemClass(item)}
              >
                <ItemContent item={item} />
              </button>
            ))}
          </div>
        </div>
      )}

      {open && !wide && (
        <Sheet title={title} onClose={() => setOpen(false)}>
          {intro}
          {sheetExtra}
          {items.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={item.selected}
              onClick={() => select(item)}
              className={itemClass(item)}
            >
              <ItemContent item={item} />
            </button>
          ))}
          <Button kind="secondary" onClick={() => setOpen(false)} className="mx-3 mt-3">
            {t('actions.cancel')}
          </Button>
        </Sheet>
      )}
    </div>
  );
}
