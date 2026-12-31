import { useTranslation } from 'react-i18next';
import type { ApiProblem } from '@/shared/api/problem';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { MessageCard } from '@/shared/ui/MessageCard';
import { PlatePage } from '../PlatePage';

export function NotFoundPage() {
  const { t } = useTranslation();
  usePageTitle(t('notFound.title'));
  return (
    <PlatePage>
      <MessageCard
        icon="unlink"
        title={t('notFound.title')}
        action={<ButtonLink to="/app">{t('actions.goToReports')}</ButtonLink>}
      >
        {t('notFound.body')}
      </MessageCard>
    </PlatePage>
  );
}

export function UnexpectedPage({ problem, onRetry }: { problem?: ApiProblem; onRetry: () => void }) {
  const { t } = useTranslation();
  usePageTitle(t('unexpected.title'));
  return (
    <PlatePage>
      <MessageCard
        icon={problem?.code === 'network' ? 'wifi' : 'warning'}
        title={t('unexpected.title')}
        action={
          <Button icon="rotate" onClick={onRetry}>
            {t('actions.tryAgain')}
          </Button>
        }
      >
        {problem?.traceId
          ? t('unexpected.bodyWithTrace', { traceId: problem.traceId })
          : t('unexpected.body')}
      </MessageCard>
    </PlatePage>
  );
}

/** Shown when a page crashes, or when its code cannot be loaded. */
export function CrashPage() {
  return <UnexpectedPage onRetry={() => window.location.reload()} />;
}
