import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { ReportStatus, Severity } from '@/shared/api/contract';
import { severities, statuses } from '@/shared/lib/reportLabels';

export interface ReportFilters {
  projectId: string | null;
  status: ReportStatus | null;
  severity: Severity | null;
  page: number;
}

export function readFilters(params: URLSearchParams): ReportFilters {
  const page = Number(params.get('page'));
  const project = params.get('project');
  return {
    projectId: project && /^[\da-f-]{36}$/i.test(project) ? project : null,
    status: statuses.find((status) => status === params.get('status')) ?? null,
    severity: severities.find((severity) => severity === params.get('severity')) ?? null,
    page: Number.isInteger(page) && page > 0 && page < 1_000_000 ? page : 1,
  };
}

export function writeFilters({ projectId, status, severity, page }: ReportFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (projectId) params.set('project', projectId);
  if (status) params.set('status', status);
  if (severity) params.set('severity', severity);
  if (page > 1) params.set('page', String(page));
  return params;
}

/** The inbox filters live in the address, so Back, reload and shared links keep them. */
export function useReportFilters() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => readFilters(params), [params]);

  /** Any change other than the page itself goes back to the first page. */
  const setFilters = useCallback(
    (change: Partial<ReportFilters>, options?: { replace?: boolean }) =>
      setParams((current) => writeFilters({ ...readFilters(current), page: 1, ...change }), options),
    [setParams],
  );

  return { filters, setFilters };
}
