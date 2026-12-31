import { useSyncExternalStore } from 'react';

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (listener) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', listener);
      return () => media.removeEventListener('change', listener);
    },
    () => window.matchMedia(query).matches,
  );
}

/** Same values as the breakpoints in src/shared/theme/index.css. */
export const useIsTablet = () => useMediaQuery('(min-width: 48rem)');
export const useIsDesktop = () => useMediaQuery('(min-width: 64rem)');
