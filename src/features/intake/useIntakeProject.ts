import { useCallback, useEffect, useState } from 'react';
import { http } from '@/shared/api/client';
import type { IntakeDto } from '@/shared/api/contract';
import { isCancel, toProblem } from '@/shared/api/problem';

export type IntakeState =
  | { status: 'loading' }
  | { status: 'unavailable' }
  | { status: 'failed' }
  | { status: 'ready'; projectName: string };

/** Checks the link and reads the project's name, which is all that a reporter may see. */
export function useIntakeProject(token: string) {
  const [state, setState] = useState<IntakeState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    http
      .get<IntakeDto>(`/intake/${encodeURIComponent(token)}`, { signal: request.signal })
      .then(({ data }) => setState({ status: 'ready', projectName: data.projectName }))
      .catch((error: unknown) => {
        if (!isCancel(error))
          setState({ status: toProblem(error).status === 404 ? 'unavailable' : 'failed' });
      });
    return () => request.abort();
  }, [token, attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((count) => count + 1);
  }, []);

  return { state, retry };
}
