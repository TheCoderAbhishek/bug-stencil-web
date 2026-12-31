import { describe, expect, it } from 'vitest';
import {
  emptyDraft,
  fromServiceFields,
  scoreDraft,
  toSubmission,
  validateDraft,
  type Draft,
} from '@/features/intake/draft';

const device: Draft['device'] = {
  included: true,
  confirmed: true,
  browser: 'Chrome',
  platform: 'Android',
  width: '412',
  height: '915',
};
const complete: Draft = {
  title: ' Pay button freezes ',
  description: 'Cart stays open.',
  pageUrl: '/checkout',
  severity: 'High',
  steps: [
    { id: 1, text: 'Open cart' },
    { id: 4, text: '   ' },
    { id: 7, text: ' Tap Pay' },
  ],
  actual: 'Button freezes.',
  expected: ' ',
  frequency: 'Always',
  screenshot: null,
  device,
};
const codes = (draft: Draft) => validateDraft(draft).map(({ key, code }) => `${key}:${code}`);

describe('report draft', () => {
  it('starts with Medium severity, one empty step and an unconfirmed device', () => {
    const draft = emptyDraft();
    expect(draft).toMatchObject({
      severity: 'Medium',
      frequency: 'Unknown',
      steps: [{ text: '' }],
      device: { confirmed: false },
    });
    expect(scoreDraft(draft).points).toBe(0);
  });

  it('lists the four required answers of an empty form in form order', () => {
    expect(codes(emptyDraft())).toEqual([
      'title:titleShort',
      'description:descriptionShort',
      'steps:stepsNone',
      'actual:actualShort',
    ]);
  });

  it('sends trimmed text, no blank steps, and null for empty answers', () => {
    expect(validateDraft(complete)).toEqual([]);
    expect(toSubmission(complete, 'id-1')).toEqual({
      submissionId: 'id-1',
      title: 'Pay button freezes',
      description: 'Cart stays open.',
      pageUrl: '/checkout',
      severity: 'High',
      steps: ['Open cart', 'Tap Pay'],
      expected: null,
      actual: 'Button freezes.',
      frequency: 'Always',
      environment: { browser: 'Chrome', platform: 'Android', width: 412, height: 915, confirmed: true },
    });
  });

  it('sends no device details when the person leaves them out', () => {
    const draft = { ...complete, device: { ...device, included: false, confirmed: false, width: 'x' } };
    expect(validateDraft(draft)).toEqual([]);
    expect(toSubmission(draft, 'id-1').environment).toBeNull();
  });

  it('accepts unknown details only while they are not confirmed', () => {
    const unknown = { ...device, browser: '', width: '' };
    expect(codes({ ...complete, device: { ...unknown, confirmed: false } })).toEqual([]);
    expect(codes({ ...complete, device: unknown })).toEqual([
      'browser:deviceRequired',
      'width:deviceRequired',
    ]);
  });

  it.each(['0', '32769', '12.5', '-1', 'wide', '1e3'])('refuses %s as a dimension', (height) => {
    expect(codes({ ...complete, device: { ...device, height } })).toEqual(['height:dimension']);
  });

  it('reports long text with its length, and short steps by row', () => {
    const draft = {
      ...complete,
      title: 'a'.repeat(121),
      steps: [{ id: 3, text: 'x' }],
      expected: 'no',
      pageUrl: 'nope',
    };
    expect(validateDraft(draft)).toEqual([
      { key: 'title', code: 'tooLong', max: 120, length: 121 },
      { key: 'pageUrl', code: 'pageUrl' },
      { key: 'step-3', code: 'stepShort' },
      { key: 'expected', code: 'expectedShort' },
    ]);
  });

  it('finds the row that the service means, although blank rows were not sent', () => {
    expect(
      fromServiceFields({ 'steps[1]': ['length'], 'environment.width': ['range'], other: ['x'] }, complete),
    ).toEqual(['step-7', 'width']);
  });
});
