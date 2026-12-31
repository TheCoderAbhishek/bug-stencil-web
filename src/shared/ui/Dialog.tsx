import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { IconButton } from './Button';
import { PlateBug } from './StencilBug';

/**
 * Opens the browser's modal dialog while the component is on the page. The browser keeps the focus inside, closes it
 * on Escape and gives the focus back afterwards. Mark the control to start with as data-autofocus.
 */
function useModal(onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  // A layout effect, because the browser can only give the focus back while the dialog is still on the page.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onCancel = (event: Event) => {
      event.preventDefault();
      close.current();
    };
    // The backdrop belongs to the dialog element. Everything else is inside its child.
    const onPointerDown = (event: Event) => {
      if (event.target === dialog) close.current();
    };
    dialog.addEventListener('cancel', onCancel);
    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.showModal();
    // Without this, the browser focuses the first button, which is Close.
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => {
      dialog.removeEventListener('cancel', onCancel);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.close();
    };
  }, []);

  return ref;
}

const widths = {
  small: 'max-w-[480px]',
  medium: 'max-w-[520px]',
  large: 'max-w-[640px]',
};

interface DialogProps {
  title: string;
  size?: keyof typeof widths;
  onClose: () => void;
  children: ReactNode;
  /** Main action first. On wide screens it moves to the end. */
  actions: ReactNode;
}

export function Dialog({ title, size = 'small', onClose, children, actions }: DialogProps) {
  const { t } = useTranslation();
  const ref = useModal(onClose);
  const titleId = useId();
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={cx('modal w-[calc(100%-2rem)] rounded-card bg-surface-raised shadow-dialog', widths[size])}
    >
      <div>
        <header className="on-plate hairline-bottom material-plate relative flex items-center gap-3 overflow-hidden py-5 ps-6 pe-3">
          <PlateBug className="-top-6 right-10 size-[130px] opacity-14" />
          <h2 id={titleId} className="relative min-w-0 flex-1 type-h2 text-on-header">
            {title}
          </h2>
          <IconButton
            kind="header"
            icon="close"
            label={t('actions.close')}
            onClick={onClose}
            className="relative"
          />
        </header>
        <div className="flex flex-col gap-6 p-6">
          <div className="flex flex-col gap-4 type-body">{children}</div>
          <footer className="flex flex-col gap-3 tablet:flex-row-reverse">{actions}</footer>
        </div>
      </div>
    </dialog>
  );
}

/** A panel that slides up from the bottom of a phone. */
export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useModal(onClose);
  const titleId = useId();
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="modal sheet rounded-t-sheet bg-surface-raised shadow-dialog"
    >
      <div className="flex flex-col gap-1 px-3 pt-3 pb-6">
        <span aria-hidden="true" className="mx-auto h-1 w-11 rounded-full bg-border-control" />
        <h2 id={titleId} className="px-3 py-2 type-small font-semibold text-text-muted">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}
