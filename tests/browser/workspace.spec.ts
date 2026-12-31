import { expect, test, type Page } from '@playwright/test';
import { FakeService, projectId } from './fakeService';
import { collectErrors, denyClipboard, expectNothingClipped } from './helpers';

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 768;

/** Rotate and Disable are buttons on wide screens, and a sheet on phones. */
async function linkAction(page: Page, name: 'Rotate' | 'Disable') {
  if (isPhone(page)) {
    await page.getByRole('button', { name: 'More link actions' }).click();
    await page.getByRole('button', { name: `${name} link` }).click();
  } else {
    await page.getByRole('button', { name, exact: true }).click();
  }
  await page
    .getByRole('dialog')
    .getByRole('button', { name: `${name} link` })
    .click();
}

test('from a new account to a working link', async ({ page, context }) => {
  const errors = collectErrors(page);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await FakeService.start(page, (fake) => {
    fake.user = null;
  });
  await page.goto('/app');
  await expect(page).toHaveURL('/login');
  await page.getByRole('link', { name: 'Create an account' }).click();
  await page.getByLabel('Email').fill('new@example.com');
  await page.getByLabel('Password', { exact: true }).fill('short');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Use at least 12 characters.')).toBeVisible();
  await expect(page.getByLabel('Password', { exact: true })).toBeFocused();
  await page.getByLabel('Password', { exact: true }).fill('made-up test words');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Your account is ready')).toBeVisible();
  await page.getByLabel('Password', { exact: true }).fill('made-up test words');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await page.getByRole('main').getByRole('button', { name: 'Create project' }).click();
  await expect(page.getByLabel('Project name')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Enter a project name.')).toBeVisible();
  await page.keyboard.type('Acme Store');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Acme Store' })).toBeVisible();

  await page.getByRole('button', { name: 'Create link' }).first().click();
  const link = page.getByText(/\/r\/[0-9a-f]{32}$/);
  await expect(link).toBeVisible();
  await expectNothingClipped(page);
  const first = await link.innerText();
  await page.getByRole('button', { name: 'Copy link' }).click();
  await expect(page.getByText('Link copied')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(first);

  await linkAction(page, 'Rotate');
  await expect(page.getByText('New link created. The old one no longer works.')).toBeVisible();
  await expect(link).not.toHaveText(first);
  await linkAction(page, 'Disable');
  await expect(page.getByText('Reporting link is off')).toBeVisible();
  expect(errors).toEqual([]);
});

test('a link is never shown again, and the page says how to get a new one', async ({ page }) => {
  await FakeService.start(page, (fake) => fake.withProject());
  await page.goto(`/app?project=${projectId}`);
  await page.getByRole('button', { name: 'Copy link' }).click();
  const dialog = page.getByRole('dialog', { name: 'This link can’t be shown again' });
  await expect(dialog).toBeVisible();
  await expectNothingClipped(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'Copy link' })).toBeFocused();
});

test('without clipboard access the link is ready to copy by hand', async ({ page }) => {
  await denyClipboard(page);
  await FakeService.start(page, (fake) => fake.withProject(false));
  await page.goto(`/app?project=${projectId}`);
  await page.getByRole('button', { name: 'Create link' }).first().click();
  await page.getByRole('button', { name: 'Copy link' }).click();
  const field = page.getByRole('dialog').getByRole('textbox');
  await expect(field).toBeFocused();
  const selected = await field.evaluate((input: HTMLInputElement) =>
    input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0),
  );
  expect(selected).toMatch(/\/r\/[0-9a-f]{32}$/);
});

test('renames a project', async ({ page }) => {
  await FakeService.start(page, (fake) => fake.withProject());
  await page.goto(`/app?project=${projectId}`);
  await page.getByRole('button', { name: 'Rename project' }).click();
  await expect(page.getByLabel('Project name')).toHaveValue('Acme Store');
  await page.getByLabel('Project name').fill('Acme Shop');
  await page.getByRole('button', { name: 'Save name' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Acme Shop' })).toBeVisible();
});

test('filters and pages stay in the address, also after opening a report', async ({ page }) => {
  await FakeService.start(page, (fake) => fake.withReports(45));
  await page.goto('/app');
  await expect(page.getByText('1–20 of 45')).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('21–40 of 45')).toBeVisible();
  await expect(page).toHaveURL(/page=2/);

  await page.getByRole('group', { name: 'Filter by status' }).getByText('Open', { exact: true }).click();
  await expect(page).toHaveURL('/app?status=Open');
  await expect(page.getByText('1–12 of 12')).toBeVisible();
  await expectNothingClipped(page);

  await page.getByRole('link', { name: 'RK-1042' }).click();
  await expect(page).toHaveURL('/app/reports/1042');
  await page.getByRole('link', { name: 'All reports' }).click();
  await expect(page).toHaveURL('/app?status=Open');

  await page.goto('/app?page=99');
  await expect(page.getByText('41–45 of 45')).toBeVisible();
  await page.goto('/app?status=InProgress&severity=High');
  await expect(page.getByText('No reports match these filters')).toBeVisible();
  await page.getByRole('main').getByRole('button', { name: 'Clear filters' }).last().click();
  await expect(page).toHaveURL('/app');
});

test('an ended session leads back to the same page after signing in', async ({ page }) => {
  const service = await FakeService.start(page, (fake) => fake.withReports());
  await page.goto('/app/reports/1042');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Pay button freezes');
  service.user = null;
  await page.getByRole('link', { name: 'All reports' }).click();
  await expect(page.getByText('You were signed out')).toBeVisible();
  await page.getByLabel('Email').fill('dev@example.com');
  await page.getByLabel('Password', { exact: true }).fill('made-up test words');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'All projects' })).toBeVisible();
});

test('signs out', async ({ page }) => {
  await FakeService.start(page, (fake) => fake.withReports());
  await page.goto('/app');
  await page.getByRole('button', { name: /Account|dev@example.com/ }).click();
  await page.getByRole(isPhone(page) ? 'button' : 'menuitem', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByText('You were signed out')).toBeHidden();
  await page.goto('/app');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});

test('a failed list offers another try', async ({ page }) => {
  await FakeService.start(page, (fake) => {
    fake.withReports().failures['GET /reports'] = [{ status: 503, code: 'dependency_unavailable' }];
  });
  await page.goto('/app');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('RK-1042')).toBeVisible();
});

test('remembers the dark theme', async ({ page }) => {
  await FakeService.start(page, (fake) => fake.withReports());
  await page.goto('/app');
  await page.getByRole('button', { name: 'Theme' }).click();
  await page.getByRole(isPhone(page) ? 'button' : 'menuitemradio', { name: 'Dark' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
