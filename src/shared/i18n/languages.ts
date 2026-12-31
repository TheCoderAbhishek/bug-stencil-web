export interface Language {
  code: string;
  /** The language's own name. Never translated. */
  name: string;
  direction: 'ltr' | 'rtl';
}

/**
 * Languages people can choose. Add one after a native speaker has checked its files in src/locales.
 * The language menu appears when there is more than one.
 */
export const languages: readonly [Language, ...Language[]] = [
  { code: 'en', name: 'English', direction: 'ltr' },
];

export const defaultLanguage = languages[0];
const storageKey = 'bugstencil.language';

export function findLanguage(code: string | null | undefined): Language | undefined {
  return languages.find((language) => language.code === code?.split('-')[0]?.toLowerCase());
}

export function initialLanguage(): Language {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    // Storage can be blocked. The browser's languages are used then.
  }
  const wanted = [saved, ...navigator.languages].map(findLanguage).find((language) => language !== undefined);
  return wanted ?? defaultLanguage;
}

export function rememberLanguage(code: string): void {
  try {
    localStorage.setItem(storageKey, code);
  } catch {
    // The choice then lasts until the page is closed.
  }
}
