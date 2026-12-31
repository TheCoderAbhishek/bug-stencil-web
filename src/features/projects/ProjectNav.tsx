import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { ProjectDto } from '@/shared/api/contract';
import { cx } from '@/shared/lib/cx';
import { Button, IconButton } from '@/shared/ui/Button';
import { SelectField } from '@/shared/ui/Field';
import { Icon } from '@/shared/ui/Icon';
import { Logo } from '@/shared/ui/Logo';
import { Skeleton } from '@/shared/ui/Skeleton';
import { PlateBug } from '@/shared/ui/StencilBug';

interface ProjectNavProps {
  /** Null while they load. */
  projects: ProjectDto[] | null;
  /** Null means all projects. */
  selectedId: string | null;
  onCreate: () => void;
}

const firstLetter = (name: string) => Array.from(name.trim())[0]?.toLocaleUpperCase() ?? '';

function RailRow({ project, selected }: { project: ProjectDto | null; selected: boolean }) {
  const { t } = useTranslation('projects');
  return (
    <Link
      to={project ? `/app?project=${project.id}` : '/app'}
      aria-current={selected ? 'page' : undefined}
      className={cx(
        'flex min-h-14 items-center gap-3 rounded-tile px-2.5 py-2 type-small font-semibold text-on-header',
        selected ? 'material-raised-edged' : 'border border-transparent hover:bg-surface-header-raised',
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          'grid size-9 shrink-0 place-items-center rounded-md border',
          selected
            ? 'material-gold border-transparent text-on-gold'
            : 'border-gold-dash text-on-header-brand',
        )}
      >
        {project ? firstLetter(project.name) : <Icon name="layers" />}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate">{project ? project.name : t('all')}</span>
        {project && (
          <span
            className={cx(
              'flex items-center gap-1 type-caption',
              project.linkEnabled && 'text-on-header-brand',
            )}
          >
            <Icon name={project.linkEnabled ? 'link' : 'unlink'} size={10} />
            {t(project.linkEnabled ? 'linkOn' : 'linkOff')}
          </span>
        )}
      </span>
    </Link>
  );
}

/** Project list on wide screens. */
export function ProjectRail({ projects, selectedId, onCreate }: ProjectNavProps) {
  const { t } = useTranslation('projects');
  return (
    <aside className="on-plate hairline-end material-plate sticky top-0 flex h-dvh w-66 shrink-0 flex-col gap-4 overflow-hidden px-4 pt-5 pb-6">
      <PlateBug className="-bottom-24 -left-2 size-[300px] opacity-10" />
      <div className="relative ps-1.5">
        <Logo />
      </div>
      <nav
        aria-label={t('title')}
        className="relative flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-0.5"
      >
        <h2 className="px-1.5 py-2 type-small font-medium text-on-header">{t('title')}</h2>
        {projects ? (
          <>
            {projects.length > 0 && <RailRow project={null} selected={selectedId === null} />}
            {projects.map((project) => (
              <RailRow key={project.id} project={project} selected={project.id === selectedId} />
            ))}
            <Button kind="plate" icon="plus" onClick={onCreate} className="mt-1 shrink-0">
              {t('create')}
            </Button>
          </>
        ) : (
          [0, 1, 2].map((row) => <Skeleton key={row} className="h-14 rounded-tile! opacity-20" />)
        )}
      </nav>
    </aside>
  );
}

/** Project choice on phones and tablets. */
export function ProjectPicker({
  projects,
  selectedId,
  onCreate,
  onSelect,
}: ProjectNavProps & { projects: ProjectDto[]; onSelect: (id: string | null) => void }) {
  const { t } = useTranslation('projects');
  return (
    <div className="flex items-end gap-2 rounded-card bg-surface-base p-4 shadow-card">
      <SelectField
        label={t('project')}
        value={selectedId ?? ''}
        onChange={(event) => onSelect(event.target.value || null)}
        className="flex-1"
      >
        <option value="">{t('all')}</option>
        {projects.map((project) => (
          <option key={project.id} value={project.id}>
            {project.name}
          </option>
        ))}
      </SelectField>
      <IconButton
        kind="outline"
        icon="plus"
        label={t('create')}
        onClick={onCreate}
        className="h-12 tablet:hidden"
      />
      <Button kind="secondary" icon="plus" onClick={onCreate} className="h-12 max-tablet:hidden">
        {t('create')}
      </Button>
    </div>
  );
}
