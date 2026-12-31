import { limits } from '@/shared/lib/score';

/** Same rule as the service: an https:// address or a path with one leading slash, without its query. Blank is fine. */
export function isPageUrlValid(input: string): boolean {
  const text = input.trim();
  if (text === '') return true;
  // eslint-disable-next-line no-control-regex
  if (/[\s\u0000-\u001f\u007f-\u009f\\]/.test(text)) return false;

  const bare = text.split(/[?#]/, 1)[0] ?? '';
  if (bare.length > limits.pageUrl.max) return false;
  if (bare.startsWith('/')) return !bare.startsWith('//');
  if (!/^https:\/\//i.test(bare)) return false;
  const authority = bare.slice('https://'.length).split('/', 1)[0] ?? '';
  return authority !== '' && !authority.includes('@') && URL.canParse(bare);
}
