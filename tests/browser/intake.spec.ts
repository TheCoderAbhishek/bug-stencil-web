import { expect, test } from '@playwright/test';
import { FakeService, png, token } from './fakeService';
import { collectErrors, expectNothingClipped, tabTo } from './helpers';

const link = `/r/${token}`;

test('a client sends a full report with only the keyboard, after one failure', async ({ page }) => {
  const errors = collectErrors(page);
  const service = await FakeService.start(page, (fake) => {
    fake.user = null;
    fake.failures[`POST /intake/${token}`] = [{ status: 503, code: 'dependency_unavailable' }];
  });
  await page.goto(link);
  const press = (key: string) => page.keyboard.press(key);
  const type = async (label: string, text: string) => {
    await tabTo(page, page.getByLabel(label, { exact: true }));
    await page.keyboard.type(text);
  };
  const send = page.getByRole('button', { name: 'Send report' });

  // An empty form: the focus moves to the list of errors, and from there to the first field.
  await tabTo(page, send);
  await press('Enter');
  await expect(page.locator(':focus')).toContainText('Fix 4 things, then send again');
  await expectNothingClipped(page);
  await tabTo(page, page.getByRole('link', { name: 'Title' }));
  await press('Enter');
  await expect(page.getByLabel('Title', { exact: true })).toBeFocused();
  await expect(page.getByLabel('Title', { exact: true })).toBeInViewport();

  await page.keyboard.type('Pay button freezes');
  await type('Description', 'Cart stays open.');
  await type('Affected page', '/checkout');
  await tabTo(page, page.getByRole('radio', { name: 'Medium' }));
  await press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'High' })).toBeChecked();
  await type('Step 1', 'Open cart');
  await tabTo(page, page.getByRole('button', { name: 'Add step' }));
  await press('Enter');
  await expect(page.getByLabel('Step 2', { exact: true })).toBeFocused();
  await page.keyboard.type('Tap Pay');
  await type('What happened?', 'Button freezes.');
  await type('What should have happened?', 'Payment page opens.');
  await tabTo(page, page.getByRole('radio', { name: 'Not sure' }));
  await press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Always' })).toBeChecked();

  await tabTo(page, page.getByLabel('Screenshot', { exact: true }));
  const chooser = page.waitForEvent('filechooser');
  await press('Space');
  await (await chooser).setFiles({ name: 'cart.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByRole('img', { name: 'Your screenshot' })).toBeVisible();
  await tabTo(page, page.getByLabel('These details are correct'));
  await press('Space');
  await expect(page.getByText('All report details supplied.').first()).toBeVisible();
  await expectNothingClipped(page);

  // The service is down for a moment. Nothing is lost, and the second try is the same submission.
  await tabTo(page, send);
  await press('Enter');
  await expect(page.getByRole('alert')).toContainText('Your report was not sent');
  await expect(page.getByLabel('Title', { exact: true })).toHaveValue('Pay button freezes');
  await expect(page.getByRole('img', { name: 'Your screenshot' })).toBeVisible();
  await expectNothingClipped(page);
  await tabTo(page, send);
  await press('Enter');
  await expect(page.getByRole('heading', { name: 'Report RK-1042 received.' })).toBeFocused();
  await expectNothingClipped(page);

  expect(service.submissions).toHaveLength(2);
  expect(service.submissions[1]).toEqual(service.submissions[0]);
  expect(service.submissions[0]).toMatchObject({
    title: 'Pay button freezes',
    pageUrl: '/checkout',
    severity: 'High',
    steps: ['Open cart', 'Tap Pay'],
    expected: 'Payment page opens.',
    frequency: 'Always',
    environment: { confirmed: true },
  });
  expect(errors).toEqual([]);
});

test('too many reports: a countdown, then another try', async ({ page }) => {
  await FakeService.start(page, (fake) => {
    fake.failures[`POST /intake/${token}`] = [{ status: 429, code: 'rate_limited', retryAfter: 3 }];
  });
  await page.goto(link);
  await page.getByLabel('Title', { exact: true }).fill('Pay button freezes');
  await page.getByLabel('Description', { exact: true }).fill('Cart stays open.');
  await page.getByLabel('Step 1', { exact: true }).fill('Open cart');
  await page.getByLabel('What happened?', { exact: true }).fill('Button freezes.');
  const send = page.getByRole('button', { name: 'Send report' });
  await send.click();
  await expect(page.getByRole('alert')).toContainText('Please wait 3 seconds');
  await expect(send).toBeDisabled();
  await expect(send).toBeEnabled({ timeout: 6000 });
  await send.click();
  await expect(page.getByRole('heading', { name: 'Report RK-1042 received.' })).toBeVisible();
});

test('a file that is not an image is refused, and the report can go without it', async ({ page }) => {
  await FakeService.start(page);
  await page.goto(link);
  const input = page.getByLabel('Screenshot', { exact: true });
  for (const buffer of [Buffer.from('<svg/>'), png.subarray(0, 40)]) {
    await input.setInputFiles({ name: 'cart.png', mimeType: 'image/png', buffer });
    await expect(page.getByText('This file can’t be used', { exact: true })).toBeVisible();
  }
  await expectNothingClipped(page);
  await page.getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByText('Choose a screenshot')).toBeVisible();
});

test('leaving a started report asks first', async ({ page }) => {
  await FakeService.start(page);
  await page.goto(link);
  await page.getByLabel('Title', { exact: true }).fill('Pay');
  const asked = page.waitForEvent('dialog');
  await page.close({ runBeforeUnload: true });
  expect((await asked).type()).toBe('beforeunload');
  await (await asked).accept();
});

test('a replaced link explains itself and shows nothing about the project', async ({ page }) => {
  await FakeService.start(page);
  await page.goto('/r/old-token');
  await expect(page.getByRole('heading', { name: 'This link isn’t working' })).toBeVisible();
  await expect(page.locator('body')).not.toContainText('Acme');
});

test('the reporting page downloads no code of the inbox', async ({ page }) => {
  const files: string[] = [];
  page.on('request', (request) => files.push(request.url()));
  await FakeService.start(page);
  await page.goto(link);
  await page.getByLabel('Title', { exact: true }).waitFor();
  expect(files.filter((url) => /Workspace|ReportRoute|SignIn/.test(url))).toEqual([]);
  expect(files.every((url) => url.startsWith('http://localhost:4173/'))).toBe(true);
});
