import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router';
import { LinkBar } from '@/features/projects/LinkBar';
import { ProjectNameDialog } from '@/features/projects/ProjectNameDialog';
import { ProjectPicker, ProjectRail } from '@/features/projects/ProjectNav';
import { useProjects } from '@/features/projects/useProjects';
import { Inbox } from '@/features/reports/Inbox';
import { SeverityFilter } from '@/features/reports/SeverityFilter';
import { useReportFilters } from '@/features/reports/useReportFilters';
import { problemText } from '@/shared/i18n/problemText';
import { useIsDesktop } from '@/shared/lib/useMediaQuery';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { Button, IconButton } from '@/shared/ui/Button';
import { LanguageMenu, ThemeMenu } from '@/shared/ui/Header';
import { HeroPage } from '@/shared/ui/HeroPage';
import { EmptyState } from '@/shared/ui/MessageCard';
import { LoadingText, Skeleton } from '@/shared/ui/Skeleton';
import { useToast } from '@/shared/ui/toast';
import { AccountMenu } from '../AccountMenu';
import { SkipLink } from '../PlatePage';

/** Projects, the reporting link and the inbox on one page. */
export function WorkspacePage() {
  const { t } = useTranslation(['projects', 'common']);
  const { t: tErrors } = useTranslation('errors');
  const toast = useToast();
  const desktop = useIsDesktop();
  const { state, freshLinks, actions, retry } = useProjects();
  const { filters, setFilters } = useReportFilters();
  const [dialog, setDialog] = useState<'create' | 'rename' | null>(null);

  const projects = state.status === 'ready' ? state.projects : null;
  const project = projects?.find(({ id }) => id === filters.projectId) ?? null;
  const hasProjects = projects !== null && projects.length > 0;
  const title = project?.name ?? t(projects?.length === 0 ? 'title' : 'all');
  usePageTitle(title);

  if (projects && filters.projectId && !project) return <Navigate to="/app" replace />;

  const openCreate = () => setDialog('create');
  const filtered = filters.status !== null || filters.severity !== null;

  const content = (
    <>
      {state.status === 'loading' && (
        <div className="flex flex-col gap-4 rounded-card bg-surface-base p-6 shadow-card">
          <LoadingText>{t('common:loading')}</LoadingText>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-3/5" />
        </div>
      )}
      {state.status === 'failed' && (
        <EmptyState
          announce
          icon="warning"
          title={t('loadFailed')}
          action={
            <Button icon="rotate" onClick={retry}>
              {t('common:actions.tryAgain')}
            </Button>
          }
        >
          {problemText(state.problem, tErrors)}
        </EmptyState>
      )}
      {projects?.length === 0 && (
        <EmptyState
          icon="folder"
          title={t('empty.title')}
          action={
            <Button icon="plus" onClick={openCreate}>
              {t('create')}
            </Button>
          }
        >
          {t('empty.body')}
        </EmptyState>
      )}
      {hasProjects && (
        <>
          {!desktop && (
            <ProjectPicker
              projects={projects}
              selectedId={filters.projectId}
              onCreate={openCreate}
              onSelect={(projectId) => setFilters({ projectId, status: null, severity: null })}
            />
          )}
          {project && (
            <LinkBar key={project.id} project={project} freshUrl={freshLinks[project.id]} actions={actions} />
          )}
          <Inbox
            filters={filters}
            setFilters={setFilters}
            whenEmpty={
              <EmptyState icon="inbox" title={t('noReports.title')}>
                {t(
                  project
                    ? project.linkEnabled
                      ? 'noReports.linkOn'
                      : 'noReports.linkOff'
                    : 'noReports.all',
                )}
              </EmptyState>
            }
          />
        </>
      )}
    </>
  );

  const dialogs = (
    <>
      {dialog === 'create' && (
        <ProjectNameDialog
          mode="create"
          onClose={() => setDialog(null)}
          onSave={async (name) => {
            const created = await actions.create(name);
            setFilters({ projectId: created.id, status: null, severity: null });
            toast(t('toast.created'));
          }}
        />
      )}
      {dialog === 'rename' && project && (
        <ProjectNameDialog
          mode="rename"
          initialName={project.name}
          onClose={() => setDialog(null)}
          onSave={async (name) => {
            await actions.rename(project.id, name);
            toast(t('toast.renamed'));
          }}
        />
      )}
    </>
  );

  if (desktop) {
    return (
      <div className="flex min-h-dvh">
        <SkipLink />
        <ProjectRail projects={projects} selectedId={filters.projectId} onCreate={openCreate} />
        <div className="flex min-w-0 flex-1 flex-col gap-6 px-8 pt-4 pb-10">
          <header className="-mb-3 flex justify-end gap-2">
            <LanguageMenu />
            <ThemeMenu plain />
            <AccountMenu plain />
          </header>
          <main id="content" tabIndex={-1} className="flex min-w-0 flex-col gap-6 outline-none">
            <div className="flex items-end justify-between gap-6">
              <div className="flex min-h-12 min-w-0 items-center gap-3">
                <h1 className="min-w-0 type-hero">{title}</h1>
                {project && <IconButton icon="pen" label={t('rename')} onClick={() => setDialog('rename')} />}
              </div>
              {hasProjects && (
                <div className="flex shrink-0 items-end gap-2">
                  {filtered && (
                    <Button
                      kind="ghost"
                      icon="close"
                      className="h-12"
                      onClick={() => setFilters({ status: null, severity: null })}
                    >
                      {t('common:actions.clearFilters')}
                    </Button>
                  )}
                  <SeverityFilter
                    value={filters.severity}
                    onChange={(severity) => setFilters({ severity })}
                    className="w-55"
                  />
                </div>
              )}
            </div>
            {content}
          </main>
        </div>
        {dialogs}
      </div>
    );
  }

  return (
    <>
      <SkipLink />
      <HeroPage
        headerExtra={<AccountMenu />}
        bugClass="top-2 -right-4 size-[180px] opacity-16"
        hero={
          <div className="relative flex min-h-11 items-center justify-between gap-3 px-4 pt-1 pb-18 tablet:px-10">
            <h1 className="min-w-0 type-h1 text-on-header tablet:type-hero">{title}</h1>
            {project && (
              <IconButton kind="header" icon="pen" label={t('rename')} onClick={() => setDialog('rename')} />
            )}
          </div>
        }
      >
        <div className="relative -mt-13 flex flex-col gap-3 px-3 pb-8 tablet:gap-5 tablet:px-10">
          {content}
        </div>
      </HeroPage>
      {dialogs}
    </>
  );
}
