import { describe, expect, it } from 'vitest';
import { isPageUrlValid } from '@/features/intake/pageUrl';

describe('affected page', () => {
  it.each([
    '',
    '   ',
    '/',
    '/checkout',
    ' /checkout?cart=1#top ',
    'https://shop.example/cart',
    'HTTPS://shop.example',
    'https://shop.example/@team',
    'https://shop.example/a?b=\u00e9',
  ])('accepts %j', (value) => expect(isPageUrlValid(value)).toBe(true));

  it.each([
    'checkout',
    '//evil.example',
    'http://shop.example',
    'javascript:alert(1)',
    'https://',
    'https:///path',
    'https://user@shop.example',
    'https://@shop.example',
    'https://user:pass@shop.example/a',
    '/two words',
    '/back\\slash',
    '/line\nbreak',
    `/${'a'.repeat(500)}`,
  ])('refuses %j', (value) => expect(isPageUrlValid(value)).toBe(false));

  it('counts the length without the query', () => {
    expect(isPageUrlValid(`/${'a'.repeat(499)}?${'b'.repeat(900)}`)).toBe(true);
  });
});
