import { createContext, use } from 'react';

export type ShowToast = (message: string) => void;

export const ToastContext = createContext<ShowToast>(() => {
  throw new Error('ToastProvider is missing.');
});

/** Shows a short confirmation and reads it out. */
export function useToast(): ShowToast {
  return use(ToastContext);
}
