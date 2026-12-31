import type { Frequency, Severity } from '@/shared/api/contract';
import { calculateScore, isDimension, isWithin, limits, type Score } from '@/shared/lib/score';
import { detectDevice, type Device } from './device';
import { isPageUrlValid } from './pageUrl';
import type { Screenshot } from './screenshot';

export interface StepRow {
  id: number;
  text: string;
}

export interface Draft {
  title: string;
  description: string;
  pageUrl: string;
  severity: Severity;
  steps: StepRow[];
  actual: string;
  expected: string;
  frequency: Frequency;
  screenshot: Screenshot | null;
  device: Device & { included: boolean; confirmed: boolean };
}

export function emptyDraft(): Draft {
  return {
    title: '',
    description: '',
    pageUrl: '',
    severity: 'Medium',
    steps: [{ id: 1, text: '' }],
    actual: '',
    expected: '',
    frequency: 'Unknown',
    screenshot: null,
    device: { ...detectDevice(), included: true, confirmed: false },
  };
}

const blankToNull = (text: string) => text.trim() || null;
const toDimension = (text: string) => (/^\d{1,9}$/.test(text.trim()) ? Number(text) : null);

function toEnvironment({ included, confirmed, ...device }: Draft['device']) {
  if (!included) return null;
  return {
    browser: blankToNull(device.browser),
    platform: blankToNull(device.platform),
    width: toDimension(device.width),
    height: toDimension(device.height),
    confirmed,
  };
}

export function scoreDraft(draft: Draft): Score {
  return calculateScore({
    ...draft,
    steps: draft.steps.map((step) => step.text),
    hasScreenshot: draft.screenshot !== null,
    environment: toEnvironment(draft.device),
  });
}

/** The JSON part of the request. */
export function toSubmission(draft: Draft, submissionId: string) {
  return {
    submissionId,
    title: draft.title.trim(),
    description: draft.description.trim(),
    pageUrl: blankToNull(draft.pageUrl),
    severity: draft.severity,
    steps: draft.steps.map((step) => step.text.trim()).filter(Boolean),
    expected: blankToNull(draft.expected),
    actual: draft.actual.trim(),
    frequency: draft.frequency,
    environment: toEnvironment(draft.device),
  };
}

type TextKey = 'title' | 'description' | 'pageUrl' | 'actual' | 'expected';
type DeviceKey = keyof Device;
/** "steps" is about the whole list, "step-3" about the row with ID 3. */
export type FieldKey = TextKey | DeviceKey | 'steps' | `step-${number}`;

export type ErrorCode =
  | 'titleShort'
  | 'descriptionShort'
  | 'actualShort'
  | 'expectedShort'
  | 'tooLong'
  | 'pageUrl'
  | 'stepsNone'
  | 'stepsMany'
  | 'stepShort'
  | 'deviceRequired'
  | 'dimension'
  | 'other';

export interface FieldError {
  key: FieldKey;
  code: ErrorCode;
  /** For "tooLong". */
  max?: number;
  length?: number;
}

/** ID of the control that belongs to a field, for error links and focus. */
export function controlId(key: FieldKey, draft: Draft): string {
  return key === 'steps' ? `report-step-${draft.steps[0]?.id ?? 1}` : `report-${key}`;
}

/** Everything that stops the report from being sent, in the order of the form. */
export function validateDraft(draft: Draft): FieldError[] {
  const errors: FieldError[] = [];

  function checkText(key: FieldKey, text: string, range: { min: number; max: number }, short: ErrorCode) {
    if (isWithin(text, range)) return;
    const length = text.trim().length;
    errors.push(length > range.max ? { key, code: 'tooLong', max: range.max, length } : { key, code: short });
  }

  checkText('title', draft.title, limits.title, 'titleShort');
  checkText('description', draft.description, limits.description, 'descriptionShort');
  if (!isPageUrlValid(draft.pageUrl)) errors.push({ key: 'pageUrl', code: 'pageUrl' });

  const written = draft.steps.filter((step) => step.text.trim() !== '');
  if (written.length < limits.steps.min) errors.push({ key: 'steps', code: 'stepsNone' });
  if (written.length > limits.steps.max) errors.push({ key: 'steps', code: 'stepsMany' });
  for (const step of written) checkText(`step-${step.id}`, step.text, limits.step, 'stepShort');

  checkText('actual', draft.actual, limits.actual, 'actualShort');
  if (draft.expected.trim() !== '') checkText('expected', draft.expected, limits.expected, 'expectedShort');

  const { included, confirmed, browser, platform, width, height } = draft.device;
  if (included) {
    const missing = (text: string) => confirmed && text.trim() === '';
    if (missing(browser)) errors.push({ key: 'browser', code: 'deviceRequired' });
    if (missing(platform)) errors.push({ key: 'platform', code: 'deviceRequired' });
    for (const [key, text] of [
      ['width', width],
      ['height', height],
    ] as const) {
      if (missing(text)) errors.push({ key, code: 'deviceRequired' });
      else if (text.trim() !== '' && !isDimension(toDimension(text))) errors.push({ key, code: 'dimension' });
    }
  }
  return errors;
}

/** Field names from the service, such as "steps[1]" and "environment.width", as fields of this form. */
export function fromServiceFields(fieldCodes: Record<string, string[]>, draft: Draft): FieldKey[] {
  const written = draft.steps.filter((step) => step.text.trim() !== '');
  const names = new Map<string, FieldKey>([
    ...(['title', 'description', 'pageUrl', 'actual', 'expected', 'steps'] as const).map(
      (key) => [key, key] as const,
    ),
    ...(['browser', 'platform', 'width', 'height'] as const).map(
      (key) => [`environment.${key}`, key] as const,
    ),
    ...written.map((step, index) => [`steps[${index}]`, `step-${step.id}`] as const),
  ]);
  return Object.keys(fieldCodes)
    .map((name) => names.get(name))
    .filter((key) => key !== undefined);
}
