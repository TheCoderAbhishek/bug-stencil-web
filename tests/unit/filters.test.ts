import { describe, expect, it } from 'vitest';
import { readFilters, writeFilters } from '@/features/reports/useReportFilters';

const projectId = '01a2cbf0-d5d6-796c-9df3-52b70337a624';

describe('inbox filters in the address', () => {
  it('survives a round trip', () => {
    const filters = { projectId, status: 'InProgress', severity: 'High', page: 3 } as const;
    expect(readFilters(writeFilters(filters))).toEqual(filters);
  });

  it('keeps the address short without filters', () => {
    expect(writeFilters({ projectId: null, status: null, severity: null, page: 1 }).toString()).toBe('');
  });

  it.each(['status=open&severity=huge&page=-1&project=../x', 'page=1.5', 'page=abc', 'page=99999999999'])(
    'ignores %s',
    (query) => {
      expect(readFilters(new URLSearchParams(query))).toEqual({
        projectId: null,
        status: null,
        severity: null,
        page: 1,
      });
    },
  );
});
