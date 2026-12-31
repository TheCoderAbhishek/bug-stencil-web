import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ProjectDto } from '@/shared/api/contract';
import { toProblem } from '@/shared/api/problem';
import { problemText } from '@/shared/i18n/problemText';
import { copyText } from '@/shared/lib/clipboard';
import { cx } from '@/shared/lib/cx';
import { useIsTablet } from '@/shared/lib/useMediaQuery';
import { Alert } from '@/shared/ui/Alert';
import { Button, IconButton } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { Menu } from '@/shared/ui/Menu';
import { PlateBug } from '@/shared/ui/StencilBug';
import { useToast } from '@/shared/ui/toast';
import { CopyLinkDialog, LinkConfirmDialog } from './LinkDialogs';
import type { ProjectActions } from './useProjects';

interface LinkBarProps {
  project: ProjectDto;
  /** The link, while it can still be shown. */
  freshUrl: string | undefined;
  actions: ProjectActions;
}

/** State and actions of one project's reporting link. */
export function LinkBar({ project, freshUrl, actions }: LinkBarProps) {
  const { t } = useTranslation('projects');
  const { t: tErrors } = useTranslation('errors');
  const toast = useToast();
  const wide = useIsTablet();
  const [dialog, setDialog] = useState<'rotate' | 'disable' | 'lost' | 'copy' | null>(null);
  const [creating, setCreating] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const enabled = project.linkEnabled;
  const fresh = enabled && freshUrl !== undefined;

  async function create() {
    setCreating(true);
    setFailure(null);
    try {
      await actions.createLink(project.id);
      toast(t('toast.linkCreated'));
    } catch (error) {
      setFailure(problemText(toProblem(error), tErrors));
    } finally {
      setCreating(false);
    }
  }

  async function copy() {
    if (!fresh) setDialog('lost');
    else if (await copyText(freshUrl)) toast(t('toast.linkCopied'));
    else setDialog('copy');
  }

  async function confirm() {
    if (dialog === 'disable') {
      await actions.disableLink(project.id);
      toast(t('toast.linkDisabled'));
    } else {
      await actions.createLink(project.id);
      toast(t('toast.linkRotated'));
    }
  }

  const plain = fresh ? 'plate' : 'secondary';
  return (
    <section
      aria-label={t('link.label')}
      className={cx(
        'relative flex flex-col gap-4 rounded-card',
        fresh
          ? 'on-plate material-plate-edged p-4 text-on-header shadow-plate tablet:px-8 tablet:py-7'
          : 'bg-surface-base p-4 shadow-card tablet:px-5 desktop:flex-row desktop:items-center',
      )}
    >
      {fresh && (
        <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-card">
          <PlateBug className="-top-4 -right-16 size-[180px] opacity-16" />
        </span>
      )}

      <div className="relative flex min-w-0 flex-1 items-center gap-4">
        <span
          className={cx(
            'grid size-12 shrink-0 place-items-center rounded-tile',
            fresh ? 'material-gold text-on-gold' : 'material-plate-edged text-on-header-brand',
          )}
        >
          <Icon name={enabled ? 'link' : 'unlink'} size={20} />
        </span>
        <div className="min-w-0">
          <h2 className={cx('type-body font-semibold', fresh && 'text-on-header-brand')}>
            {t(enabled ? 'link.onTitle' : 'link.offTitle')}
          </h2>
          <p className={cx('type-small', !fresh && 'text-text-muted')}>
            {t(fresh ? 'link.freshBody' : enabled ? 'link.onBody' : 'link.offBody')}
          </p>
        </div>
      </div>

      {failure && (
        <Alert tone="danger" announce>
          {failure}
        </Alert>
      )}

      <div className={cx('relative flex flex-col gap-3', fresh && 'desktop:flex-row desktop:items-stretch')}>
        {fresh && (
          <p
            dir="ltr"
            className="min-w-0 flex-1 rounded-control border border-dashed border-gold-dash px-4 py-3 type-code break-all text-on-header-brand select-all"
          >
            {freshUrl}
          </p>
        )}
        <div className="flex shrink-0 items-center gap-2">
          {enabled ? (
            <>
              <Button
                kind={fresh ? 'gold' : wide ? 'secondary' : 'primary'}
                icon="copy"
                onClick={() => void copy()}
                className="flex-1 desktop:flex-none"
              >
                {t('link.copy')}
              </Button>
              <Button
                kind={plain}
                icon="rotate"
                onClick={() => setDialog('rotate')}
                className="max-tablet:hidden"
              >
                {t('link.rotate')}
              </Button>
              <Button
                kind={plain}
                icon="ban"
                onClick={() => setDialog('disable')}
                className="max-tablet:hidden"
              >
                {t('link.disable')}
              </Button>
              <Menu
                className="tablet:hidden"
                title={t('link.label')}
                items={[
                  {
                    key: 'rotate',
                    label: t('link.rotateLink'),
                    icon: 'rotate',
                    onSelect: () => setDialog('rotate'),
                  },
                  {
                    key: 'disable',
                    label: t('link.disableLink'),
                    icon: 'ban',
                    onSelect: () => setDialog('disable'),
                  },
                ]}
                trigger={(props) => (
                  <IconButton
                    {...props}
                    kind={fresh ? 'header' : 'outline'}
                    icon="more"
                    label={t('link.moreActions')}
                  />
                )}
              />
            </>
          ) : (
            <Button
              icon="link"
              loading={creating}
              onClick={() => void create()}
              className="flex-1 desktop:flex-none"
            >
              {t('link.create')}
            </Button>
          )}
        </div>
      </div>

      {dialog === 'copy' && freshUrl && <CopyLinkDialog url={freshUrl} onClose={() => setDialog(null)} />}
      {(dialog === 'rotate' || dialog === 'disable' || dialog === 'lost') && (
        <LinkConfirmDialog question={dialog} onConfirm={confirm} onClose={() => setDialog(null)} />
      )}
    </section>
  );
}
