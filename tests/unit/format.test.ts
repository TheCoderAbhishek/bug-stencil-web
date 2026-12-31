import { describe, expect, it, vi } from 'vitest';
import { formatDateTime, formatFileSize, formattingLocale } from '@/shared/i18n/format';

describe('dates and numbers', () => {
  it('uses the region of the reader when it fits the language', () => {
    expect(formattingLocale('en', ['de-DE', 'en-IN'])).toBe('en-IN');
    expect(formattingLocale('de', ['en-US'])).toBe('de');
    expect(formattingLocale('en', [])).toBe('en-GB');
  });

  it('writes dates as in the design', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-GB']);
    expect(formatDateTime('2026-12-30T11:12:00Z', 'en', 'Asia/Kolkata')).toBe('30 Dec 2026, 16:42');
  });

  it('keeps the time and PM together', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US']);
    expect(formatDateTime('2026-12-30T11:12:00Z', 'en', 'Asia/Kolkata')).toBe('Dec 30, 2026, 4:42\u00a0PM');
  });

  it('writes file sizes', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-GB']);
    expect(formatFileSize(1.24 * 1024 * 1024, 'en')).toBe('1.2 MB');
    expect(formatFileSize(10, 'en')).toBe('1 kB');
  });
});
