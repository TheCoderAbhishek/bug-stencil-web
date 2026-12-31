import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDateTime, formatFileSize, formatNumber } from './format';

export function useFormat() {
  const { i18n } = useTranslation();
  const language = i18n.language;
  return useMemo(
    () => ({
      dateTime: (iso: string) => formatDateTime(iso, language),
      number: (value: number) => formatNumber(value, language),
      fileSize: (bytes: number) => formatFileSize(bytes, language),
    }),
    [language],
  );
}
