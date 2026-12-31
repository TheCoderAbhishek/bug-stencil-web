import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import type { ApiProblem } from '@/shared/api/problem';
import { useSession } from '@/shared/api/session';
import { problemText } from '@/shared/i18n/problemText';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { Alert } from '@/shared/ui/Alert';
import { AccessLayout } from './AccessLayout';
import { readAccessState } from './accessState';
import { CredentialsForm } from './CredentialsForm';

export function SignInPage() {
  const { t } = useTranslation('auth');
  const { t: tErrors } = useTranslation('errors');
  const { signIn } = useSession();
  const state = readAccessState(useLocation().state);
  const [problem, setProblem] = useState<ApiProblem | null>(null);
  usePageTitle(t('signIn.title'));

  function notice() {
    if (problem?.code === 'invalid_credentials') {
      return (
        <Alert tone="danger" announce title={t('notice.failedTitle')}>
          {t('notice.failedBody')}
        </Alert>
      );
    }
    if (problem) {
      return (
        <Alert tone="danger" announce title={t('notice.problemTitle')}>
          {problemText(problem, tErrors)}
        </Alert>
      );
    }
    if (state.createdEmail) {
      return (
        <Alert tone="success" announce title={t('notice.createdTitle')}>
          {t('notice.createdBody')}
        </Alert>
      );
    }
    if (state.ended) {
      return (
        <Alert tone="info" announce title={t('notice.endedTitle')}>
          {t('notice.endedBody')}
        </Alert>
      );
    }
    return null;
  }

  return (
    <AccessLayout title={t('signIn.title')} lead={t('signIn.lead')} notice={notice()}>
      <CredentialsForm
        mode="signIn"
        initialEmail={state.createdEmail}
        submitLabel={t('signIn.submit')}
        onProblem={setProblem}
        onSubmit={signIn}
      />
      <p className="flex flex-wrap gap-x-1 type-small text-text-muted">
        {t('signIn.switchText')}
        <Link
          to="/register"
          state={{ from: state.from }}
          className="font-semibold text-action-text underline"
        >
          {t('signIn.switchLink')}
        </Link>
      </p>
    </AccessLayout>
  );
}
