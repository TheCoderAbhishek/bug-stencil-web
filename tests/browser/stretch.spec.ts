import { expect, test } from '@playwright/test';
import { FakeService, projectId, token } from './fakeService';
import { expectNothingClipped } from './helpers';

/** Other languages need up to 40% more room than English. This build adds that length to every text. */
const widths = [320, 360, 768, 1024, 1280];

const guest = (fake: FakeService) => {
  fake.user = null;
};
const screens = [
  { name: 'sign in', path: '/login', setUp: guest },
  { name: 'register', path: '/register', setUp: guest },
  { name: 'form', path: `/r/${token}`, setUp: guest },
  { name: 'link that is off', path: '/r/old', setUp: guest },
  { name: 'no projects', path: '/app', setUp: () => undefined },
  { name: 'inbox', path: '/app', setUp: (fake: FakeService) => void fake.withReports(5) },
  {
    name: 'project',
    path: `/app?project=${projectId}`,
    setUp: (fake: FakeService) => void fake.withReports(5),
  },
  { name: 'report', path: '/app/reports/1042', setUp: (fake: FakeService) => void fake.withReports() },
];

for (const { name, path, setUp } of screens) {
  test(`${name} has room for longer languages`, async ({ page }) => {
    await FakeService.start(page, setUp);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await expect(page.getByText(/lorem/).first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForLoadState('networkidle');
      await test.step(`${width} px`, () => expectNothingClipped(page));
    }
    if (name === 'form') {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.locator('button[type=submit]').click();
      await expectNothingClipped(page);
    }
  });
}
