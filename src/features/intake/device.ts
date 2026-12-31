export interface Device {
  /** Empty when unknown. */
  browser: string;
  platform: string;
  width: string;
  height: string;
}

export const browsers = ['Chrome', 'Safari', 'Firefox', 'Edge', 'Samsung Internet', 'Opera'] as const;
export const platforms = ['Android', 'iOS', 'iPadOS', 'Windows', 'macOS', 'ChromeOS', 'Linux'] as const;

/** The first match wins: most browsers also name Chrome and Safari in their user agent. */
const browserPatterns: [RegExp, (typeof browsers)[number]][] = [
  [/Edg(e|A|iOS)?\//, 'Edge'],
  [/OPR\/|OPiOS\/|Opera/, 'Opera'],
  [/SamsungBrowser\//, 'Samsung Internet'],
  [/Firefox\/|FxiOS\//, 'Firefox'],
  [/Chrome\/|CriOS\//, 'Chrome'],
  [/Safari\//, 'Safari'],
];

const platformPatterns: [RegExp, (typeof platforms)[number]][] = [
  [/Android/, 'Android'],
  [/iPhone|iPod/, 'iOS'],
  [/iPad/, 'iPadOS'],
  [/Windows/, 'Windows'],
  [/CrOS/, 'ChromeOS'],
  [/Mac OS X|Macintosh/, 'macOS'],
  [/Linux/, 'Linux'],
];

const match = (patterns: [RegExp, string][], userAgent: string) =>
  patterns.find(([pattern]) => pattern.test(userAgent))?.[1] ?? '';

/** Reads what this browser says about itself. The person reviews it before it counts. */
export function detectDevice(
  { userAgent, maxTouchPoints }: Pick<Navigator, 'userAgent' | 'maxTouchPoints'> = navigator,
  { width, height }: Pick<Screen, 'width' | 'height'> = screen,
): Device {
  const platform = match(platformPatterns, userAgent);
  const dimension = (value: number) => (value > 0 ? String(Math.round(value)) : '');
  return {
    browser: match(browserPatterns, userAgent),
    // An iPad says it is a Mac, but no Mac has a touch screen.
    platform: platform === 'macOS' && maxTouchPoints > 1 ? 'iPadOS' : platform,
    width: dimension(width),
    height: dimension(height),
  };
}
