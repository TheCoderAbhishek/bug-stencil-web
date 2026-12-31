import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { changeLanguage } from '@/shared/i18n/i18n';
import { findLanguage, languages } from '@/shared/i18n/languages';
import { setTheme, themeChoices, useTheme, type ThemeChoice } from '@/shared/theme/theme';
import { IconButton } from './Button';
import type { IconName } from './Icon';
import { Logo } from './Logo';
import { Menu } from './Menu';

const themeIcons: Record<ThemeChoice, IconName> = { light: 'sun', dark: 'moon', system: 'half' };

export function useThemeItems() {
  const { t } = useTranslation();
  const theme = useTheme();
  return themeChoices.map((choice) => ({
    key: choice,
    label: t(`theme.${choice}`),
    icon: themeIcons[choice],
    selected: theme === choice,
    onSelect: () => setTheme(choice),
  }));
}

/** "plain" is for light pages, where the button has no plate behind it. */
export function ThemeMenu({ plain }: { plain?: boolean }) {
  const { t } = useTranslation();
  const items = useThemeItems();
  return (
    <Menu
      title={t('header.theme')}
      items={items}
      trigger={(props) => (
        <IconButton {...props} kind={plain ? 'default' : 'bare'} icon="half" label={t('header.theme')} />
      )}
    />
  );
}

/** Hidden until a second language is released. */
export function LanguageMenu() {
  const { t, i18n } = useTranslation();
  if (languages.length < 2) return null;
  return (
    <Menu
      title={t('header.language')}
      items={languages.map((language) => ({
        key: language.code,
        label: language.name,
        selected: findLanguage(i18n.language)?.code === language.code,
        onSelect: () => void changeLanguage(language.code),
      }))}
      trigger={(props) => <IconButton {...props} kind="bare" icon="globe" label={t('header.language')} />}
    />
  );
}

interface HeaderProps {
  /** Gives the header its own plate, for pages without a hero. */
  bar?: boolean;
  /** Lays the header over the plate of a HeroPage. */
  overlay?: boolean;
  children?: ReactNode;
}

/** Logo and controls at the top of a plate. */
export function Header({ bar, overlay, children }: HeaderProps) {
  return (
    <header
      className={cx(
        'on-plate z-20 flex h-16 items-center justify-between gap-3 ps-4 pe-2 tablet:h-20 tablet:px-10',
        overlay ? 'absolute inset-x-0 top-0' : 'relative',
        bar && 'hairline-bottom material-plate',
      )}
    >
      <Logo />
      <div className="flex items-center gap-1">
        <LanguageMenu />
        <ThemeMenu />
        {children}
      </div>
    </header>
  );
}
