/**
 * Dates and numbers follow the reader's own region when it matches the language on screen.
 * An Indian browser with the English interface gets en-IN, for example.
 */
export function formattingLocale(
  language: string,
  preferred: readonly string[] = navigator.languages,
): string {
  const match = preferred.find((locale) => locale.toLowerCase().startsWith(`${language}-`));
  return match ?? (language === 'en' ? 'en-GB' : language);
}

export function formatDateTime(iso: string, language: string, timeZone?: string): string {
  return (
    new Intl.DateTimeFormat(formattingLocale(language), { dateStyle: 'medium', timeStyle: 'short', timeZone })
      .format(new Date(iso))
      // Keeps "5:21" and "PM" on one line.
      .replace(/\s(?=\S+$)/, (space, position: number, text: string) =>
        /\d$/.test(text.slice(0, position)) ? '\u00a0' : space,
      )
  );
}

export function formatNumber(value: number, language: string): string {
  return new Intl.NumberFormat(formattingLocale(language)).format(value);
}

/** Bytes as "1.2 MB" or "640 KB", in the reader's number format. */
export function formatFileSize(bytes: number, language: string): string {
  const megabytes = bytes >= 1024 * 1024;
  return new Intl.NumberFormat(formattingLocale(language), {
    style: 'unit',
    unit: megabytes ? 'megabyte' : 'kilobyte',
    maximumFractionDigits: megabytes ? 1 : 0,
  }).format(megabytes ? bytes / 1024 / 1024 : Math.max(1, bytes / 1024));
}
