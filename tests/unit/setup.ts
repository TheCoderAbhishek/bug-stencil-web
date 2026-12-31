import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeAll, vi } from 'vitest';
import { startI18n } from '@/shared/i18n/i18n';

/** Width of the pretend window. Media queries in src use min-width only. */
export const viewport = { width: 375 };

// jsdom has no layout, no media queries and no modal dialogs.
window.matchMedia = (query: string) =>
  ({
    matches: Number(/min-width:\s*(\d+)rem/.exec(query)?.[1] ?? Infinity) * 16 <= viewport.width,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }) as unknown as MediaQueryList;
window.scrollTo = () => undefined;
Element.prototype.scrollTo = () => undefined;
HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute('open', '');
};
HTMLDialogElement.prototype.close = function () {
  this.removeAttribute('open');
};

beforeAll(startI18n);

afterEach(() => {
  cleanup();
  viewport.width = 375;
  vi.useRealTimers();
});
