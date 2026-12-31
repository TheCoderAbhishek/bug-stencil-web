import type { PostProcessorModule } from 'i18next';

const accents: Record<string, string> = {
  a: 'á',
  e: 'ë',
  i: 'î',
  o: 'ö',
  u: 'ü',
  A: 'Å',
  E: 'É',
  O: 'Ø',
  U: 'Ü',
};

/** A stand-in for a long language: accents, and about 40% more letters. Used by the layout tests only. */
export const stretch = {
  type: 'postProcessor',
  name: 'stretch',
  process(value: string) {
    const accented = value.replace(/[aeiouAEOU]/g, (letter) => accents[letter] ?? letter);
    const extra = 'lorem ipsum dolor sit amet '.repeat(8).slice(0, Math.ceil(value.length * 0.4));
    return `${accented} ${extra}`.trim();
  },
} satisfies PostProcessorModule;
