import { describe, expect, it } from 'vitest';
import { english, namespaces } from '@/shared/i18n/i18n';
import { languages } from '@/shared/i18n/languages';

type Tree = { [key: string]: string | Tree };

const files = import.meta.glob<Tree>('/src/locales/*/*.json', { eager: true, import: 'default' });
const sources = import.meta.glob<string>('/src/**/*.{ts,tsx}', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const flatten = (tree: Tree, prefix = ''): [string, string][] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [[prefix + key, value] as [string, string]]
      : flatten(value, `${prefix}${key}.`),
  );
const placeholders = (text: string) => (text.match(/{{\w+}}/g) ?? []).sort().join();
/** Languages have different plural forms, so "_one" and "_other" count as one key. */
const base = (key: string) => key.replace(/_(zero|one|two|few|many|other)$/, '');

describe('translations', () => {
  it.each(languages.map((language) => language.code))(
    '%s has every text with the same placeholders',
    (code) => {
      for (const namespace of namespaces) {
        const translated = new Map(
          flatten(files[`/src/locales/${code}/${namespace}.json`] ?? {}).map(([key, text]) => [
            base(key),
            text,
          ]),
        );
        const original = new Map(flatten(english[namespace]).map(([key, text]) => [base(key), text]));
        expect([...translated.keys()].sort(), namespace).toEqual([...original.keys()].sort());
        for (const [key, text] of original) {
          expect(placeholders(translated.get(key) ?? ''), `${namespace}:${key}`).toBe(placeholders(text));
        }
      }
    },
  );

  it('has no invisible characters and no text that is never shown', () => {
    const code = Object.values(sources).join('\n');
    for (const namespace of namespaces) {
      for (const [key, text] of flatten(english[namespace])) {
        expect(text, key).not.toMatch(/[\u200b-\u200d\u2060\ufeff]/);
        // Keys can be built from parts, such as t(`status.${status}`). The start of the key is then in the source.
        const parent = base(key).split('.').slice(0, -1).join('.');
        const used =
          [base(key), `${parent}.$`].some((part) => part && code.includes(part)) ||
          code.includes(`'${base(key)}'`);
        expect(used, `${namespace}:${key} is not used`).toBe(true);
      }
    }
  });
});
