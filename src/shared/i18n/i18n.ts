import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import auth from '@/locales/en/auth.json';
import common from '@/locales/en/common.json';
import errors from '@/locales/en/errors.json';
import intake from '@/locales/en/intake.json';
import projects from '@/locales/en/projects.json';
import reports from '@/locales/en/reports.json';
import { defaultLanguage, findLanguage, initialLanguage, rememberLanguage } from './languages';
import { stretch } from './stretch';

export const namespaces = ['common', 'auth', 'projects', 'intake', 'reports', 'errors'] as const;
export const english = { common, auth, projects, intake, reports, errors };

/** Files of the other languages. Each one loads when somebody chooses it. */
const files = import.meta.glob<Record<string, unknown>>(['@/locales/*/*.json', '!@/locales/en/*.json'], {
  import: 'default',
});

async function loadLanguage(code: string): Promise<void> {
  if (code === defaultLanguage.code) return;
  await Promise.all(
    namespaces.map(async (namespace) => {
      const load = files[`/src/locales/${code}/${namespace}.json`];
      if (load) i18next.addResourceBundle(code, namespace, await load());
    }),
  );
}

export async function changeLanguage(code: string): Promise<void> {
  const language = findLanguage(code) ?? defaultLanguage;
  await loadLanguage(language.code);
  await i18next.changeLanguage(language.code);
  document.documentElement.lang = language.code;
  document.documentElement.dir = language.direction;
  rememberLanguage(language.code);
}

export async function startI18n(): Promise<void> {
  // "npm run dev -- --mode stretch" makes every text longer, to find labels that do not fit.
  if (import.meta.env.MODE === 'stretch') i18next.use(stretch);

  await i18next.use(initReactI18next).init({
    lng: defaultLanguage.code,
    fallbackLng: defaultLanguage.code,
    resources: { en: english },
    ns: namespaces,
    defaultNS: 'common',
    interpolation: { escapeValue: false },
    postProcess: import.meta.env.MODE === 'stretch' ? [stretch.name] : false,
  });

  const language = initialLanguage();
  if (language.code !== defaultLanguage.code) await changeLanguage(language.code);
}

export { i18next };
