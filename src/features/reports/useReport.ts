import { useCallback, useEffect, useState } from 'react';
import { http } from '@/shared/api/client';
import type { ReportDetailDto, ReportStatus } from '@/shared/api/contract';
import { isCancel, toProblem, type ApiProblem } from '@/shared/api/problem';

export type ReportState =
  | { status: 'loading' }
  | { status: 'failed'; problem: ApiProblem }
  | { status: 'ready'; report: ReportDetailDto };

export type StatusChange = 'changed' | 'conflict';

const path = (id: string) => `/reports/${encodeURIComponent(id)}`;

export function useReport(id: string) {
  const [state, setState] = useState<ReportState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    http
      .get<ReportDetailDto>(path(id), { signal: request.signal })
      .then(({ data }) => setState({ status: 'ready', report: data }))
      .catch((error: unknown) => {
        if (!isCancel(error)) setState({ status: 'failed', problem: toProblem(error) });
      });
    return () => request.abort();
  }, [id, attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((count) => count + 1);
  }, []);

  /** After a conflict the latest report is loaded, so the next choice starts from the real status. */
  const changeStatus = useCallback(
    async (report: ReportDetailDto, status: ReportStatus): Promise<StatusChange> => {
      let result: StatusChange = 'changed';
      let latest: ReportDetailDto;
      try {
        const { data } = await http.patch<ReportDetailDto>(`${path(id)}/status`, {
          status,
          version: report.version,
        });
        latest = data;
      } catch (error) {
        if (toProblem(error).status !== 409) throw error;
        result = 'conflict';
        latest = (await http.get<ReportDetailDto>(path(id))).data;
      }
      setState({ status: 'ready', report: latest });
      return result;
    },
    [id],
  );

  return { state, retry, changeStatus };
}
