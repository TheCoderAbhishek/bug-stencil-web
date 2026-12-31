import type { TFunction } from 'i18next';
import type { ApiProblem } from '@/shared/api/problem';

/** A sentence for failures that no screen handles in its own way. */
export function problemText(problem: ApiProblem, t: TFunction<'errors'>): string {
  if (problem.code === 'network') return t('network');
  if (problem.code === 'not_found') return t('notFound');
  if (problem.code === 'csrf_invalid') return t('csrf');
  return problem.traceId ? t('unexpectedWithTrace', { traceId: problem.traceId }) : t('unexpected');
}
