import { describe, expect, it } from 'vitest';
import { detectDevice } from '@/features/intake/device';

const webkit = 'AppleWebKit/537.36 (KHTML, like Gecko)';
const screen = { width: 412, height: 915 };

describe('device detection', () => {
  it.each([
    [
      `Mozilla/5.0 (Linux; Android 10; K) ${webkit} Chrome/140.0.0.0 Mobile Safari/537.36`,
      'Chrome',
      'Android',
    ],
    [
      `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${webkit} Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0`,
      'Edge',
      'Windows',
    ],
    [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0',
      'Firefox',
      'Windows',
    ],
    [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
      'Safari',
      'macOS',
    ],
    [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0 Mobile/15E148 Safari/604.1',
      'Chrome',
      'iOS',
    ],
    [
      `Mozilla/5.0 (Linux; Android 10; K) ${webkit} SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36`,
      'Samsung Internet',
      'Android',
    ],
    [
      `Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) ${webkit} Chrome/140.0.0.0 Safari/537.36`,
      'Chrome',
      'ChromeOS',
    ],
    [
      `Mozilla/5.0 (X11; Linux x86_64) ${webkit} Chrome/140.0.0.0 Safari/537.36 OPR/120.0.0.0`,
      'Opera',
      'Linux',
    ],
    ['something else', '', ''],
  ])('reads %s', (userAgent, browser, platform) => {
    expect(detectDevice({ userAgent, maxTouchPoints: 0 }, screen)).toEqual({
      browser,
      platform,
      width: '412',
      height: '915',
    });
  });

  it('tells an iPad from a Mac', () => {
    const userAgent =
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15';
    expect(detectDevice({ userAgent, maxTouchPoints: 5 }, screen).platform).toBe('iPadOS');
  });

  it('leaves an unknown screen size empty', () => {
    expect(detectDevice({ userAgent: '', maxTouchPoints: 0 }, { width: 0, height: 0 })).toMatchObject({
      width: '',
      height: '',
    });
  });
});
