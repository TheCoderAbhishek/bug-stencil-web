import { useTranslation } from 'react-i18next';
import { toProblem } from '@/shared/api/problem';
import { useSession } from '@/shared/api/session';
import { problemText } from '@/shared/i18n/problemText';
import { cx } from '@/shared/lib/cx';
import { IconButton } from '@/shared/ui/Button';
import { useThemeItems } from '@/shared/ui/Header';
import { Icon } from '@/shared/ui/Icon';
import { Menu } from '@/shared/ui/Menu';
import { useIsDesktop, useIsTablet } from '@/shared/lib/useMediaQuery';
import { useToast } from '@/shared/ui/toast';

/** The email shows beside the icon on wide screens. "plain" is for light pages, without a plate behind it. */
export function AccountMenu({ plain }: { plain?: boolean }) {
  const { t } = useTranslation();
  const { t: tErrors } = useTranslation('errors');
  const { state, signOut } = useSession();
  const toast = useToast();
  const themeItems = useThemeItems();
  const wide = useIsTablet();
  const desktop = useIsDesktop();
  const email = state.status === 'ready' ? (state.user?.email ?? '') : '';

  return (
    <Menu
      title={wide ? t('header.account') : t('header.theme')}
      intro={
        <div className="mb-2 border-b border-border-subtle px-3 pt-2 pb-3">
          <p className="type-caption text-text-muted">{t('header.signedInAs')}</p>
          <p className="type-small font-semibold break-all">{email}</p>
        </div>
      }
      items={[
        ...(wide ? [] : themeItems),
        {
          key: 'signOut',
          label: t('header.signOut'),
          icon: 'signOut',
          onSelect: () =>
            void signOut().catch((error: unknown) => toast(problemText(toProblem(error), tErrors))),
        },
      ]}
      trigger={(props) =>
        desktop ? (
          <button
            {...props}
            type="button"
            className={cx(
              'flex min-h-11 max-w-72 items-center gap-2 rounded-tile px-3 type-small font-medium',
              plain ? 'hover:bg-action-soft' : 'text-on-header hover:bg-surface-header-raised',
            )}
          >
            <Icon name="user" size={16} />
            <span className="sr-only">{t('header.account')}</span>
            <span className="truncate">{email}</span>
            <Icon name="down" size={10} />
          </button>
        ) : (
          <IconButton {...props} kind="bare" icon="user" label={t('header.account')} />
        )
      }
    />
  );
}
