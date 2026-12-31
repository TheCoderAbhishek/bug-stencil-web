import { randomUUID } from 'node:crypto';
import type { Page, Request, Route } from '@playwright/test';
import type {
  ProblemDetails,
  ProjectDto,
  ReportDetailDto,
  ReportPageDto,
  ReportStatus,
} from '../../src/shared/api/contract';

export const projectId = '5f0d3c1e-0000-4000-8000-000000000001';
export const token = 'synthetic-link-token';

/** A 4 x 4 pixel PNG. */
export const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAEElEQVR4nGOIElGDIwbiOADz9AlBQKJyPAAAAABJRU5ErkJggg==',
  'base64',
);

export function report(values: Partial<ReportDetailDto> = {}): ReportDetailDto {
  const id = values.id ?? '1042';
  return {
    id,
    reference: `RK-${id}`,
    projectId,
    projectName: 'Acme Store',
    title: 'Pay button freezes',
    description: 'Cart stays open.',
    pageUrl: '/checkout',
    severity: 'High',
    frequency: 'Always',
    steps: ['Open cart', 'Tap Pay'],
    expected: 'Payment page opens.',
    actual: 'Button freezes.',
    environment: { browser: 'Chrome', platform: 'Android', width: 412, height: 915, confirmed: true },
    status: 'Open',
    score: 100,
    hasScreenshot: true,
    createdUtc: '2026-12-30T11:12:00Z',
    updatedUtc: '2026-12-30T11:12:00Z',
    version: 'v1',
    ...values,
  };
}

type Failure = Partial<ProblemDetails> & { status: number; code: string; retryAfter?: number };

/** Answers /api requests in the browser, with the same rules as the real service where the tests depend on them. */
export class FakeService {
  user: { id: string; email: string } | null = { id: '1', email: 'dev@example.com' };
  projects: ProjectDto[] = [];
  reports: ReportDetailDto[] = [];
  /** Failures for the next requests to a path that ends with the key, oldest first. */
  failures: Record<string, Failure[]> = {};
  /** Every report that was sent to the reporting link, also the ones that failed. */
  submissions: Record<string, unknown>[] = [];

  static async start(page: Page, setUp: (service: FakeService) => void = () => undefined) {
    const service = new FakeService();
    setUp(service);
    await page.route('**/api/**', (route) => service.answer(route));
    return service;
  }

  withProject(linkEnabled = true): this {
    this.projects = [{ id: projectId, name: 'Acme Store', linkEnabled, createdUtc: '2026-12-01T09:00:00Z' }];
    return this;
  }

  withReports(count = 1): this {
    const statuses: ReportStatus[] = ['Open', 'InProgress', 'Resolved', 'Closed'];
    this.withProject();
    this.reports = Array.from({ length: count }, (_, index) =>
      report({ id: String(1042 - index), status: statuses[index % 4], severity: index % 2 ? 'Low' : 'High' }),
    );
    return this;
  }

  private async answer(route: Route): Promise<void> {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api/, '');
    const send = (status: number, body?: unknown) =>
      route.fulfill({
        status,
        contentType: 'application/json',
        body: body === undefined ? '' : JSON.stringify(body),
      });
    const fail = ({ retryAfter, ...problem }: Failure) =>
      route.fulfill({
        status: problem.status,
        contentType: 'application/problem+json',
        headers: retryAfter ? { 'Retry-After': String(retryAfter) } : {},
        body: JSON.stringify({ title: problem.code, traceId: '7c1e04ab92d64a1f', ...problem }),
      });

    if (path.startsWith('/intake/') && request.method() === 'POST')
      this.submissions.push(readReport(request));
    const failing = Object.keys(this.failures).find((key) => `${request.method()} ${path}`.endsWith(key));
    const failure = failing && this.failures[failing]?.shift();
    if (failure) return fail(failure);

    const key = `${request.method()} ${path}`;
    if (key === 'GET /session') return send(200, { user: this.user, csrfToken: 'csrf' });
    if (key === 'POST /auth/register') return send(201);
    if (key === 'POST /auth/login') {
      this.user = { id: '1', email: (request.postDataJSON() as { email: string }).email };
      return send(204);
    }
    if (key === 'POST /auth/logout') {
      this.user = null;
      return send(204);
    }
    if (key === `GET /intake/${token}`) return send(200, { projectName: 'Acme Store' });
    if (key === `POST /intake/${token}`) return send(201, { reference: 'RK-1042', score: 100 });
    if (path.startsWith('/intake/')) return fail({ status: 404, code: 'link_unavailable' });
    if (!this.user) return fail({ status: 401, code: 'authentication_required' });

    if (key === 'GET /projects') return send(200, this.projects);
    if (key === 'POST /projects') {
      const { name } = request.postDataJSON() as { name: string };
      const project = { id: randomUUID(), name, linkEnabled: false, createdUtc: '2026-12-31T09:00:00Z' };
      this.projects.unshift(project);
      return send(201, project);
    }
    const project = this.projects.find((item) => path.startsWith(`/projects/${item.id}`));
    if (project && path.endsWith('/link')) {
      project.linkEnabled = request.method() === 'POST';
      return project.linkEnabled
        ? send(200, { url: `${url.origin}/r/${randomUUID().replaceAll('-', '')}` })
        : send(204);
    }
    if (project && request.method() === 'PATCH') {
      project.name = (request.postDataJSON() as { name: string }).name;
      return send(200, project);
    }
    if (key === 'GET /reports') return send(200, this.page(url.searchParams));

    const found = this.reports.find((item) => path.startsWith(`/reports/${item.id}`));
    if (!found) return fail({ status: 404, code: 'not_found' });
    if (path.endsWith('/image')) return route.fulfill({ status: 200, contentType: 'image/png', body: png });
    if (path.endsWith('/status')) {
      const change = request.postDataJSON() as { status: ReportStatus; version: string };
      if (change.version !== found.version) return fail({ status: 409, code: 'stale_version' });
      found.status = change.status;
      found.version += '+';
    }
    return send(200, found);
  }

  private page(query: URLSearchParams): ReportPageDto {
    const page = Number(query.get('page') ?? 1);
    const pageSize = Number(query.get('pageSize') ?? 20);
    const inScope = this.reports.filter(
      (item) =>
        (!query.has('projectId') || item.projectId === query.get('projectId')) &&
        (!query.has('severity') || item.severity === query.get('severity')),
    );
    const matches = inScope.filter((item) => !query.has('status') || item.status === query.get('status'));
    const count = (status: ReportStatus) => inScope.filter((item) => item.status === status).length;
    return {
      items: matches.slice((page - 1) * pageSize, page * pageSize),
      total: matches.length,
      page,
      pageSize,
      counts: {
        open: count('Open'),
        inProgress: count('InProgress'),
        resolved: count('Resolved'),
        closed: count('Closed'),
      },
    };
  }
}

/** Reads the "report" part of the multipart body. */
function readReport(request: Request): Record<string, unknown> {
  const body = request.postDataBuffer()?.toString('utf8') ?? '';
  const part = /name="report"[^\r]*\r\n(?:[^\r]+\r\n)*\r\n([\s\S]*?)\r\n--/.exec(body)?.[1];
  return part ? (JSON.parse(part) as Record<string, unknown>) : {};
}
