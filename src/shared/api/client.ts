import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import type { SessionResponse } from './contract';
import { ApiProblem, isCancel, toProblem } from './problem';

const csrfHeader = 'X-CSRF-TOKEN';
const safeMethods = new Set(['get', 'head', 'options']);

type RetryableRequest = InternalAxiosRequestConfig & { csrfRetried?: boolean };

/**
 * The app's only HTTP client. It adds the CSRF token to every write, asks for a new token once when the service
 * refuses it, and turns every failure into an ApiProblem.
 */
export const http = axios.create({ baseURL: '/api', headers: { Accept: 'application/json' } });

let csrfToken: string | null = null;
let pendingSession: Promise<SessionResponse> | null = null;
const signedOutListeners = new Set<() => void>();

/** Reads the session and keeps its CSRF token. Calls made at the same time share one request. */
export function loadSession(): Promise<SessionResponse> {
  pendingSession ??= http
    .get<SessionResponse>('/session')
    .then(({ data }) => {
      csrfToken = data.csrfToken;
      return data;
    })
    .finally(() => {
      pendingSession = null;
    });
  return pendingSession;
}

/** The token changes when someone signs in or out. */
export function forgetCsrfToken(): void {
  csrfToken = null;
}

/** Runs when the service says that the session is over. */
export function onSignedOut(listener: () => void): () => void {
  signedOutListeners.add(listener);
  return () => signedOutListeners.delete(listener);
}

http.interceptors.request.use(async (config) => {
  if (safeMethods.has((config.method ?? 'get').toLowerCase())) return config;
  if (csrfToken === null) await loadSession();
  config.headers = AxiosHeaders.from(config.headers).set(csrfHeader, csrfToken);
  return config;
});

http.interceptors.response.use(undefined, async (error: unknown) => {
  if (isCancel(error)) throw error;
  const problem = toProblem(error);
  const request = axios.isAxiosError(error) ? (error.config as RetryableRequest | undefined) : undefined;

  if (problem.code === 'csrf_invalid' && request && !request.csrfRetried) {
    forgetCsrfToken();
    return http.request({ ...request, csrfRetried: true } as RetryableRequest);
  }

  if (problem.code === 'authentication_required') {
    forgetCsrfToken();
    signedOutListeners.forEach((listener) => listener());
  }

  throw problem;
});

export { ApiProblem };
