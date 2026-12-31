import { expect, test, type Page } from '@playwright/test';
import { png } from './fakeService';
import { collectErrors, expectNothingClipped } from './helpers';

test('real service: account, project, link, report, inbox, status, Markdown', async ({
  page,
  context,
  browser,
}) => {
  const errors = collectErrors(page);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const stamp = Date.now().toString(36) + test.info().project.name;
  const email = `web-test-${stamp}@example.com`;
  const password = `made-up words ${stamp}`;
  const phone = (page.viewportSize()?.width ?? 0) < 768;

  await page.goto('/register');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Your account is ready')).toBeVisible();
  await page.getByLabel('Password', { exact: true }).fill(`${password}?`);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Email or password is not right')).toBeVisible();
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();

  await page.getByRole('main').getByRole('button', { name: 'Create project' }).click();
  await page.keyboard.type('Acme Store');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Create link' }).first().click();
  await page.getByRole('button', { name: 'Copy link' }).click();
  await expect(page.getByText('Link copied')).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());

  // The client has another browser, without an account.
  const client = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: page.viewportSize(),
    baseURL: test.info().project.use.baseURL,
  });
  const form = await client.newPage();
  const clientErrors = collectErrors(form);
  await form.goto(new URL(link).pathname);
  await form.getByLabel('Title', { exact: true }).fill('Pay button freezes');
  await form.getByLabel('Description', { exact: true }).fill('Cart stays open.\n# Not a heading');
  await form
    .getByLabel('Affected page', { exact: true })
    .fill('https://shop.example/checkout?session=secret#pay');
  await form.getByLabel('Step 1', { exact: true }).fill('Open cart');
  await form.getByRole('button', { name: 'Add step' }).click();
  await form.keyboard.type('Tap Pay');
  await form.getByLabel('What happened?', { exact: true }).fill('Button freezes.');
  await form.getByLabel('What should have happened?', { exact: true }).fill('Payment page opens.');
  await form.getByText('Always', { exact: true }).click();
  await form
    .getByLabel('Screenshot', { exact: true })
    .setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: png });
  await expect(form.getByRole('img', { name: 'Your screenshot' })).toBeVisible();
  await form.getByText('These details are correct').click();
  await form.getByRole('button', { name: 'Send report' }).click();
  await expect(form.getByRole('heading', { name: /^Report RK-\d+ received\.$/ })).toBeVisible();
  await expect(form.getByText('100 / 100 · Comprehensive')).toBeVisible();
  expect(clientErrors).toEqual([]);

  await page.goto('/app');
  await page.getByRole('link', { name: /RK-\d+/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Pay button freezes');
  await expect(page.getByRole('img', { name: /Screenshot sent with/ })).toBeVisible();
  await expectNothingClipped(page);
  await page.getByRole('button', { name: 'Change status' }).click();
  await page.getByRole(phone ? 'button' : 'menuitem', { name: 'In Progress' }).click();
  await expect(page.getByText('Status changed to In Progress')).toBeVisible();
  await page.getByRole('button', { name: 'Copy Markdown' }).click();
  await expect(page.getByText('Markdown copied')).toBeVisible();
  const markdown = await page.evaluate(() => navigator.clipboard.readText());
  expect(markdown).toContain('- Status: In Progress');
  expect(markdown).toContain('- Page: https://shop.example/checkout');
  expect(markdown).not.toContain('secret');
  expect(markdown).toContain('\\# Not a heading');
  expect(markdown).toContain('- Score: 100 / 100');
  expect(errors).toEqual([]);

  await otherAccountSeesNothing(page, client.newPage(), page.url());
  await client.close();
});

/** Another account gets the same page as for a report that does not exist. */
async function otherAccountSeesNothing(owner: Page, opening: Promise<Page>, address: string) {
  const page = await opening;
  const email = `web-test-other-${Date.now().toString(36)}@example.com`;
  await page.goto('/register');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(`made-up words ${email}`);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Your account is ready')).toBeVisible();
  await page.getByLabel('Password', { exact: true }).fill(`made-up words ${email}`);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Create your first project' })).toBeVisible();
  await page.goto(address);
  await expect(page.getByRole('heading', { name: 'We can’t find that report' })).toBeVisible();
  await owner.reload();
  await expect(owner.getByRole('heading', { level: 1 })).toContainText('Pay button freezes');
}
