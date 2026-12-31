import { useCallback, useEffect, useState } from 'react';
import { http } from '@/shared/api/client';
import type { ReportPageDto } from '@/shared/api/contract';
import { isCancel, toProblem, type ApiProblem } from '@/shared/api/problem';
import { type ReportFilters } from './useReportFilters';

export const pageSize = 20;

interface Result {
  key: string;
  page: ReportPageDto | null;
  problem: ApiProblem | null;
}

/** One page of reports. A newer request cancels the one before it, so an old answer never replaces a new one. */
export function useReports({ projectId, status, severity, page }: ReportFilters, enabled: boolean) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const key = JSON.stringify([projectId, status, severity, page, attempt]);

  useEffect(() => {
    if (!enabled) return;
    const request = new AbortController();
    http
      .get<ReportPageDto>('/reports', {
        signal: request.signal,
        params: {
          projectId: projectId ?? undefined,
          status: status ?? undefined,
          severity: severity ?? undefined,
          page,
          pageSize,
        },
      })
      .then(({ data }) => setResult({ key, page: data, problem: null }))
      .catch((error: unknown) => {
        if (!isCancel(error)) setResult({ key, page: null, problem: toProblem(error) });
      });
    return () => request.abort();
  }, [enabled, key, projectId, status, severity, page]);

  return {
    /** The latest answer. It stays on screen while the next one loads. */
    page: result?.page ?? null,
    problem: result?.key === key ? result.problem : null,
    loading: result?.key !== key,
    retry: useCallback(() => setAttempt((count) => count + 1), []),
  };
}
