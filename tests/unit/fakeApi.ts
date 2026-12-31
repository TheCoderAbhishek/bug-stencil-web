import { AxiosError, type AxiosAdapter, type AxiosResponse } from 'axios';
import { forgetCsrfToken, http } from '@/shared/api/client';

export interface Call {
  method: string;
  url: string;
  headers: Record<string, unknown>;
  data: unknown;
  params: unknown;
}

export interface Answer {
  status: number;
  body?: unknown;
  headers?: Record<string, string>;
}

/** Answers requests from memory. "network" fails as if the connection was lost. */
export function fakeApi(answer: (call: Call) => Answer | 'network' | Promise<Answer>): Call[] {
  const calls: Call[] = [];
  const adapter: AxiosAdapter = async (config) => {
    const call: Call = {
      method: (config.method ?? 'get').toUpperCase(),
      url: config.url ?? '',
      headers: { ...config.headers },
      data: config.data,
      params: config.params,
    };
    calls.push(call);
    const result = await answer(call);
    if (config.signal?.aborted) throw new AxiosError('canceled', AxiosError.ERR_CANCELED, config);
    if (result === 'network') throw new AxiosError('Network Error', AxiosError.ERR_NETWORK, config);
    const response: AxiosResponse = {
      status: result.status,
      statusText: '',
      headers: result.headers ?? {},
      data: result.body,
      config,
    };
    if (result.status >= 400) {
      throw new AxiosError('failed', AxiosError.ERR_BAD_RESPONSE, config, null, response);
    }
    return response;
  };
  http.defaults.adapter = adapter;
  forgetCsrfToken();
  return calls;
}

export const problem = (status: number, code: string, extra: object = {}): Answer => ({
  status,
  body: { status, title: code, code, traceId: 'trace-1', ...extra },
});

export const session = (csrfToken = 'token-1'): Answer => ({ status: 200, body: { user: null, csrfToken } });
