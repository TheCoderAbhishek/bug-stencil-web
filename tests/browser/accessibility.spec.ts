import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { FakeService, projectId, token } from './fakeService';

const guest = (fake: FakeService) => {
  fake.user = null;
};
const withReports = (fake: FakeService) => {
  fake.withReports(5);
};

interface Screen {
  name: string;
  path: string;
  setUp: (fake: FakeService) => void;
  ready: string;
  open?: (page: Page) => Promise<void>;
}

const screens: Screen[] = [
  { name: 'sign in', path: '/login', setUp: guest, ready: 'See the reports your clients sent.' },
  { name: 'register', path: '/register', setUp: guest, ready: 'Create your account' },
  { name: 'form', path: `/r/${token}`, setUp: guest, ready: 'What went wrong?' },
  {
    name: 'form with errors',
    path: `/r/${token}`,
    setUp: guest,
    ready: 'What went wrong?',
    open: (page) => page.getByRole('button', { name: 'Send report' }).click(),
  },
  { name: 'link that is off', path: '/r/old', setUp: guest, ready: 'This link isn’t working' },
  { name: 'no projects', path: '/app', setUp: () => undefined, ready: 'Create your first project' },
  {
    name: 'new project',
    path: '/app',
    setUp: () => undefined,
    ready: 'Create your first project',
    open: (page) => page.getByRole('main').getByRole('button', { name: 'Create project' }).click(),
  },
  { name: 'inbox', path: '/app', setUp: withReports, ready: 'RK-1042' },
  { name: 'project', path: `/app?project=${projectId}`, setUp: withReports, ready: 'RK-1042' },
  {
    name: 'new link',
    path: `/app?project=${projectId}`,
    setUp: (fake) => void fake.withProject(false),
    ready: 'Reporting link is off',
    open: (page) => page.getByRole('button', { name: 'Create link' }).first().click(),
  },
  {
    name: 'theme menu',
    path: '/app',
    setUp: withReports,
    ready: 'RK-1042',
    open: (page) => page.getByRole('button', { name: 'Theme' }).click(),
  },
  { name: 'report', path: '/app/reports/1042', setUp: withReports, ready: 'Pay button freezes' },
  {
    name: 'status menu',
    path: '/app/reports/1042',
    setUp: withReports,
    ready: 'Pay button freezes',
    open: (page) => page.getByRole('button', { name: 'Change status' }).click(),
  },
  { name: 'missing page', path: '/nothing', setUp: guest, ready: 'We can’t find that page' },
];

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } });
    for (const { name, path, setUp, ready, open } of screens) {
      test(name, async ({ page }) => {
        await FakeService.start(page, setUp);
        await page.goto(path);
        await expect(page.getByText(ready).first()).toBeVisible();
        await open?.(page);
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(
          violations.map(
            ({ id, nodes }) => `${id}: ${nodes.map((node) => node.html.slice(0, 160)).join(' | ')}`,
          ),
        ).toEqual([]);
      });
    }
  });
}
