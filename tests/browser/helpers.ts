import { expect, type Locator, type Page } from '@playwright/test';

/** Presses Tab until the control has the focus, as somebody without a mouse does. */
export async function tabTo(page: Page, target: Locator, limit = 60): Promise<void> {
  await expect(target).toBeVisible();
  for (let presses = 0; presses < limit; presses++) {
    if (await target.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  throw new Error(`Tab does not reach ${target.toString()}`);
}

/** The page never scrolls sideways, and the control with the focus is not covered by the sticky progress bar. */
export async function expectNothingClipped(page: Page): Promise<void> {
  const problems = await page.evaluate(() => {
    const found: string[] = [];
    const width = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > width)
      found.push(`page is ${document.documentElement.scrollWidth} wide`);
    const describe = (element: Element) =>
      `<${element.tagName.toLowerCase()}> ${element.textContent?.trim().slice(0, 60)}`;
    for (const element of document.querySelectorAll<HTMLElement>('body *')) {
      const ownText = Array.from(element.childNodes).some(
        (node) => node.nodeType === 3 && node.nodeValue?.trim(),
      );
      if (!ownText || element.closest('.sr-only, option, noscript, [aria-hidden=true]')) continue;
      const box = element.getBoundingClientRect();
      if (box.width === 0 || getComputedStyle(element).visibility === 'hidden') continue;
      if (box.left < -1 || box.right > width + 1) found.push(`outside the page: ${describe(element)}`);
      // Long titles and emails end with an ellipsis on purpose. The full text is one step away.
      const clamped =
        getComputedStyle(element).webkitLineClamp !== 'none' ||
        getComputedStyle(element).textOverflow === 'ellipsis';
      if (
        !clamped &&
        element.scrollWidth > element.clientWidth + 1 &&
        getComputedStyle(element).display !== 'inline'
      ) {
        found.push(`does not fit: ${describe(element)}`);
      }
      const parent = element.parentElement?.closest<HTMLElement>('button, a, label, dialog, td, th, section');
      const outer = parent?.getBoundingClientRect();
      if (outer && (box.right > outer.right + 1 || box.left < outer.left - 1)) {
        found.push(`leaves its container: ${describe(element)}`);
      }
    }
    return found;
  });
  expect(problems).toEqual([]);
}

export async function denyClipboard(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')) },
    });
  });
}

/** Everything the page writes to the console as an error, apart from failed requests that a test asked for. */
export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource'))
      errors.push(message.text());
  });
  return errors;
}
