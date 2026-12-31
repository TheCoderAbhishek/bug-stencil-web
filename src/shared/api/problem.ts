import { isAxiosError, isCancel } from 'axios';
import type { ProblemDetails, ReportStatus } from './contract';

/** A failed request in one shape, whether the service answered or the network failed. */
export class ApiProblem extends Error {
  /** HTTP status, or 0 when no answer arrived. */
  readonly status: number;
  /** Stable code from the service. "network" when no answer arrived, "unexpected_error" when it had no code. */
  readonly code: string;
  readonly traceId: string | null;
  /** Codes by field, such as { "steps[1]": ["length"] }. */
  readonly fieldCodes: Record<string, string[]>;
  readonly retryAfterSeconds: number | null;
  readonly currentStatus: ReportStatus | null;

  constructor(init: Partial<Omit<ApiProblem, keyof Error>> & { status: number; code: string }) {
    super(init.code);
    this.name = 'ApiProblem';
    this.status = init.status;
    this.code = init.code;
    this.traceId = init.traceId ?? null;
    this.fieldCodes = init.fieldCodes ?? {};
    this.retryAfterSeconds = init.retryAfterSeconds ?? null;
    this.currentStatus = init.currentStatus ?? null;
  }
}

const statuses: readonly string[] = ['Open', 'InProgress', 'Resolved', 'Closed'] satisfies ReportStatus[];

export function toProblem(error: unknown): ApiProblem {
  if (error instanceof ApiProblem) return error;
  if (!isAxiosError(error) || !error.response) return new ApiProblem({ status: 0, code: 'network' });

  const { status, headers } = error.response;
  const body: Partial<ProblemDetails> =
    typeof error.response.data === 'object' && error.response.data !== null ? error.response.data : {};
  const retryAfter = Number.parseInt(String(headers['retry-after'] ?? ''), 10);

  return new ApiProblem({
    status,
    code: body.code ?? 'unexpected_error',
    traceId: body.traceId ?? null,
    fieldCodes: body.errorCodes ?? {},
    retryAfterSeconds: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : null,
    currentStatus: statuses.includes(body.currentStatus ?? '') ? (body.currentStatus as ReportStatus) : null,
  });
}

export { isCancel };
