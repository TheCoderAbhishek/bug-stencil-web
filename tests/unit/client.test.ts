import { describe, expect, it, vi } from 'vitest';
import { http, onSignedOut } from '@/shared/api/client';
import { ApiProblem } from '@/shared/api/problem';
import { fakeApi, problem, session } from './fakeApi';

const urls = (calls: { method: string; url: string }[]) => calls.map(({ method, url }) => `${method} ${url}`);

describe('HTTP client', () => {
  it('asks for a CSRF token before the first write and sends it with every write', async () => {
    const calls = fakeApi(({ url }) => (url === '/session' ? session() : { status: 204 }));
    await http.post('/projects', {});
    await http.delete('/projects/1/link');
    expect(urls(calls)).toEqual(['GET /session', 'POST /projects', 'DELETE /projects/1/link']);
    expect(calls[1]?.headers['X-CSRF-TOKEN']).toBe('token-1');
    expect(calls[2]?.headers['X-CSRF-TOKEN']).toBe('token-1');
  });

  it('sends no token with reads', async () => {
    const calls = fakeApi(() => ({ status: 200, body: [] }));
    await http.get('/projects');
    expect(urls(calls)).toEqual(['GET /projects']);
    expect(calls[0]?.headers['X-CSRF-TOKEN']).toBeUndefined();
  });

  it('gets a new token once after csrf_invalid and repeats the request', async () => {
    let tokens = 0;
    const calls = fakeApi(({ url, headers }) => {
      if (url === '/session') return session(`token-${++tokens}`);
      return headers['X-CSRF-TOKEN'] === 'token-2'
        ? { status: 201, body: 'ok' }
        : problem(403, 'csrf_invalid');
    });
    await expect(http.post('/projects', { name: 'Acme' })).resolves.toMatchObject({ data: 'ok' });
    expect(urls(calls)).toEqual(['GET /session', 'POST /projects', 'GET /session', 'POST /projects']);
    expect(calls[3]?.data).toBe('{"name":"Acme"}');
  });

  it('stops after the second csrf_invalid', async () => {
    const calls = fakeApi(({ url }) => (url === '/session' ? session() : problem(403, 'csrf_invalid')));
    await expect(http.post('/projects', {})).rejects.toMatchObject({ code: 'csrf_invalid' });
    expect(calls).toHaveLength(4);
  });

  it('reports the end of the session', async () => {
    const ended = vi.fn();
    const stop = onSignedOut(ended);
    fakeApi(() => problem(401, 'authentication_required'));
    await expect(http.get('/reports')).rejects.toBeInstanceOf(ApiProblem);
    stop();
    expect(ended).toHaveBeenCalledOnce();
  });

  it('turns every failure into one shape', async () => {
    fakeApi(() => ({ ...problem(429, 'rate_limited'), headers: { 'retry-after': '40' } }));
    await expect(http.get('/a')).rejects.toMatchObject({
      status: 429,
      code: 'rate_limited',
      traceId: 'trace-1',
      retryAfterSeconds: 40,
    });
    fakeApi(() => 'network');
    await expect(http.get('/a')).rejects.toMatchObject({ status: 0, code: 'network', traceId: null });
    fakeApi(() => ({ status: 502, body: '<html>Bad gateway</html>' }));
    await expect(http.get('/a')).rejects.toMatchObject({ status: 502, code: 'unexpected_error' });
    fakeApi(() => problem(409, 'stale_version', { currentStatus: 'Resolved' }));
    await expect(http.get('/a')).rejects.toMatchObject({ currentStatus: 'Resolved' });
  });
});
