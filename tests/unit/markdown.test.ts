import { describe, expect, it } from 'vitest';
import { toMarkdown } from '@/features/reports/markdown';
import type { ReportDetailDto } from '@/shared/api/contract';

export const report: ReportDetailDto = {
  id: '1042',
  reference: 'RK-1042',
  projectId: '5f0d3c1e-0000-4000-8000-000000000001',
  projectName: 'Acme Store',
  title: 'Pay button freezes',
  description: 'Cart stays open.',
  pageUrl: '/checkout',
  severity: 'High',
  frequency: 'Always',
  steps: ['Open cart', 'Tap Pay'],
  expected: 'Payment page opens.',
  actual: 'Button freezes.',
  environment: { browser: 'Chrome', platform: 'Android', width: 412, height: 915, confirmed: true },
  status: 'Open',
  score: 100,
  hasScreenshot: true,
  createdUtc: '2026-12-30T11:12:00Z',
  updatedUtc: '2026-12-30T11:12:00Z',
  version: 'AAAAAAAAB9E=',
};
const origin = 'https://bugstencil.example';

describe('Markdown', () => {
  it('matches the example of the PRD', () => {
    expect(toMarkdown(report, origin)).toBe(`# RK-1042 Pay button freezes

- Project: Acme Store
- Severity: High
- Status: Open
- Page: /checkout

## Description
Cart stays open.

## Steps
1. Open cart
2. Tap Pay

## Expected
Payment page opens.

## Actual
Button freezes.

- Frequency: Always
- Environment: Chrome, Android, 412 × 915 (confirmed)
- Score: 100 / 100
- Report: https://bugstencil.example/app/reports/1042
`);
  });

  it('says "Not supplied" for everything that is missing', () => {
    const text = toMarkdown(
      {
        ...report,
        status: 'InProgress',
        pageUrl: null,
        expected: null,
        environment: { browser: null, platform: null, width: null, height: null, confirmed: false },
      },
      origin,
    );
    expect(text).toContain('- Status: In Progress\n- Page: Not supplied');
    expect(text).toContain('## Expected\nNot supplied');
    expect(text).toContain('- Environment: Not supplied\n');
  });

  it('names the parts of the device that are missing', () => {
    const environment = { browser: 'Chrome', platform: null, width: 412, height: null, confirmed: false };
    expect(toMarkdown({ ...report, environment }, origin)).toContain(
      '- Environment: Chrome, Not supplied, Not supplied (not confirmed)',
    );
  });

  it('escapes control characters, so user text cannot add structure', () => {
    const text = toMarkdown(
      {
        ...report,
        title: 'A *bold* title\n# second',
        projectName: '[x](https://evil.example)',
        description:
          '# Heading\n- item\n1. one\n    code\n<script>alert(1)</script>\n---\n===\n&lt;b&gt; R&D',
        steps: ['Open `cart`\n2. fake step'],
        actual: 'a_b | c ~~d~~ \\',
      },
      origin,
    );
    expect(text).toContain('# RK-1042 A \\*bold\\* title # second\n');
    expect(text).toContain('- Project: \\[x\\](https://evil.example)');
    expect(text).toContain(
      '\\# Heading\n\\- item\n1\\. one\ncode\n\\<script\\>alert(1)\\</script\\>\n\\---\n\\===\n\\&lt;b\\&gt; R&D',
    );
    expect(text).toContain('1. Open \\`cart\\` 2. fake step\n\n## Expected');
    expect(text).toContain('a\\_b \\| c \\~\\~d\\~\\~ \\\\');
  });

  it('never holds an image address or a reporting link', () => {
    expect(toMarkdown(report, origin)).not.toMatch(/\/image|\/r\//);
  });
});
