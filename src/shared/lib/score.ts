export const scoreItems = [
  'titleAndDescription',
  'steps',
  'expected',
  'actual',
  'screenshot',
  'environment',
  'frequency',
] as const;
export type ScoreItem = (typeof scoreItems)[number];

/** Points from the PRD, page 5. The order also breaks ties between missing items. */
export const scoreWeights: Record<ScoreItem, number> = {
  titleAndDescription: 15,
  steps: 25,
  expected: 15,
  actual: 15,
  screenshot: 15,
  environment: 10,
  frequency: 5,
};

export type ScoreBand = 'Incomplete' | 'NeedsMoreDetails' | 'Useful' | 'Comprehensive';

export function scoreBand(score: number): ScoreBand {
  if (score < 50) return 'Incomplete';
  if (score < 70) return 'NeedsMoreDetails';
  if (score < 90) return 'Useful';
  return 'Comprehensive';
}

export interface ScoredReport {
  title: string;
  description: string;
  steps: readonly string[];
  expected: string | null;
  actual: string;
  hasScreenshot: boolean;
  environment: {
    browser: string | null;
    platform: string | null;
    width: number | null;
    height: number | null;
    confirmed: boolean;
  } | null;
  frequency: string;
}

export interface Score {
  points: number;
  band: ScoreBand;
  earned: readonly ScoreItem[];
  /** Highest points first. */
  missing: readonly ScoreItem[];
}

export const limits = {
  title: { min: 5, max: 120 },
  description: { min: 5, max: 2000 },
  actual: { min: 5, max: 1500 },
  expected: { min: 3, max: 1500 },
  step: { min: 2, max: 300 },
  steps: { min: 1, max: 20 },
  pageUrl: { max: 500 },
  deviceText: { min: 1, max: 80 },
  dimension: { min: 1, max: 32768 },
  projectName: { min: 1, max: 100 },
  password: { min: 12, max: 128 },
} as const;

export function isWithin(text: string | null, { min, max }: { min: number; max: number }): boolean {
  const length = text?.trim().length ?? 0;
  return length >= min && length <= max;
}

export function isDimension(value: number | null): boolean {
  return (
    value !== null &&
    Number.isInteger(value) &&
    value >= limits.dimension.min &&
    value <= limits.dimension.max
  );
}

/**
 * The service's scoring rules, so the form can show the score while someone types.
 * The service calculates the stored score itself. contracts/score-cases.json keeps both equal.
 */
export function calculateScore(report: ScoredReport): Score {
  const steps = report.steps.filter((step) => step.trim() !== '');
  const device = report.environment;
  const isEarned: Record<ScoreItem, boolean> = {
    titleAndDescription:
      isWithin(report.title, limits.title) && isWithin(report.description, limits.description),
    steps:
      steps.length >= limits.steps.min &&
      steps.length <= limits.steps.max &&
      steps.every((step) => isWithin(step, limits.step)),
    expected: isWithin(report.expected, limits.expected),
    actual: isWithin(report.actual, limits.actual),
    screenshot: report.hasScreenshot,
    environment:
      device !== null &&
      device.confirmed &&
      isWithin(device.browser, limits.deviceText) &&
      isWithin(device.platform, limits.deviceText) &&
      isDimension(device.width) &&
      isDimension(device.height),
    frequency: report.frequency !== 'Unknown',
  };

  const earned = scoreItems.filter((item) => isEarned[item]);
  const points = earned.reduce((sum, item) => sum + scoreWeights[item], 0);
  return {
    points,
    band: scoreBand(points),
    earned,
    // Sorting is stable, so equal points stay in table order.
    missing: scoreItems.filter((item) => !isEarned[item]).sort((a, b) => scoreWeights[b] - scoreWeights[a]),
  };
}
