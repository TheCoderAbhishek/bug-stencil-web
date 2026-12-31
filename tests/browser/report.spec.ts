import { expect, test, type Page } from '@playwright/test';
import { FakeService, report } from './fakeService';
import { collectErrors, denyClipboard, expectNothingClipped, tabTo } from './helpers';

const start = (page: Page, setUp?: (fake: FakeService) => void) =>
  FakeService.start(page, (fake) => {
    fake.withReports();
    setUp?.(fake);
  });
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 768;

test('copies the report as Markdown', async ({ page, context }) => {
  const errors = collectErrors(page);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await start(page);
  await page.goto('/app/reports/1042');
  await expect(page.getByRole('img', { name: 'Screenshot sent with RK-1042' })).toBeVisible();
  await expectNothingClipped(page);
  await tabTo(page, page.getByRole('button', { name: 'Copy Markdown' }));
  await page.keyboard.press('Enter');
  await expect(page.getByText('Markdown copied')).toBeVisible();
  const copied = (await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n');
  expect(copied).toContain('# RK-1042 Pay button freezes\n\n- Project: Acme Store\n');
  expect(copied).toContain('- Report: http://localhost:4173/app/reports/1042');
  expect(errors).toEqual([]);
});

test('without clipboard access the Markdown is selected in a dialog', async ({ page }) => {
  await denyClipboard(page);
  await start(page);
  await page.goto('/app/reports/1042');
  await page.getByRole('button', { name: 'Copy Markdown' }).click();
  const text = page.getByRole('textbox', { name: 'Report as Markdown' });
  await expect(text).toBeFocused();
  const [selected, all] = await text.evaluate((area: HTMLTextAreaElement) => [
    area.value.slice(area.selectionStart, area.selectionEnd),
    area.value,
  ]);
  expect(selected).toBe(all);
  expect(selected).toContain('## Steps\n1. Open cart\n2. Tap Pay');
  await expectNothingClipped(page);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Copy Markdown' })).toBeFocused();
});

test('moves through the statuses with the keyboard, and only to the next one', async ({ page }) => {
  await start(page);
  await page.goto('/app/reports/1042');
  const change = page.getByRole('button', { name: 'Change status' });
  const role = isPhone(page) ? 'button' : 'menuitem';
  for (const [next, others] of [
    ['In Progress', ['Resolved', 'Closed']],
    ['Resolved', ['Closed', 'Open']],
    ['Closed', ['In Progress']],
    ['Open', ['Resolved']],
  ] as const) {
    await tabTo(page, change);
    await page.keyboard.press('Enter');
    const choice = page.getByRole(role, { name: next, exact: true });
    await expect(choice).toBeVisible();
    if (next !== 'Resolved') {
      for (const other of others)
        await expect(page.getByRole(role, { name: other, exact: true })).toHaveCount(0);
    }
    if (isPhone(page)) await tabTo(page, choice);
    await page.keyboard.press('Enter');
    await expect(page.getByText(`Status changed to ${next}`)).toBeVisible();
  }
});

test('a report that somebody else changed is loaded again before the next try', async ({ page }) => {
  const service = await start(page);
  await page.goto('/app/reports/1042');
  await page.getByRole('heading', { level: 1 }).waitFor();
  Object.assign(service.reports[0] ?? {}, { status: 'Resolved', version: 'v7' });
  await page.getByRole('button', { name: 'Change status' }).click();
  await page.getByRole(isPhone(page) ? 'button' : 'menuitem', { name: 'In Progress' }).click();
  await expect(page.getByRole('alert')).toContainText('It is now Resolved.');
  await expectNothingClipped(page);
});

test('shows text from reporters as text, and fits very long words', async ({ page }) => {
  const attack = '<img src=x onerror="document.title=1"><script>document.title=2</script>';
  await start(page, (fake) => {
    fake.reports = [
      report({
        title: `${'W'.repeat(119)}!`,
        description: `${attack}\n${'x'.repeat(1900)}`,
        steps: Array.from({ length: 20 }, () => 'y'.repeat(300)),
        pageUrl: `https://shop.example/${'z'.repeat(470)}`,
        actual: attack,
        expected: null,
        projectName: 'P'.repeat(100),
        hasScreenshot: false,
        environment: { browser: null, platform: null, width: null, height: null, confirmed: false },
        score: 80,
      }),
    ];
  });
  await page.goto('/app/reports/1042');
  await expect(page.getByText(attack).first()).toBeVisible();
  await expect(page).toHaveTitle(/^RK-1042/);
  await expect(page.getByText('Not supplied').first()).toBeVisible();
  await expectNothingClipped(page);
  await page.goto('/app');
  await expect(page.getByText('RK-1042')).toBeVisible();
  await expectNothingClipped(page);
});

test('a missing report', async ({ page }) => {
  await start(page);
  await page.goto('/app/reports/7');
  await expect(page.getByRole('heading', { name: 'We can’t find that report' })).toBeVisible();
  await page.getByRole('link', { name: 'Go to your reports' }).click();
  await expect(page).toHaveURL('/app');
});
