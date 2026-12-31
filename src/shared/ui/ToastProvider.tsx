import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Icon } from './Icon';
import { ToastContext } from './toast';

const visibleForMs = 5000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const show = useCallback(
    (message: string) => setToast((current) => ({ id: (current?.id ?? 0) + 1, message })),
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), visibleForMs);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={show}>
      {children}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4 tablet:top-6 tablet:bottom-auto"
      >
        {toast && (
          <div
            key={toast.id}
            className="page-enter material-plate-edged flex items-center gap-3 rounded-tile px-4 py-3 type-small font-medium text-on-header shadow-dialog"
          >
            <Icon name="ok" size={16} className="text-on-header-brand" />
            {toast.message}
          </div>
        )}
      </div>
    </ToastContext>
  );
}
