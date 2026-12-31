import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router';
import type { ApiProblem } from '@/shared/api/problem';
import { useSession } from '@/shared/api/session';
import { problemText } from '@/shared/i18n/problemText';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { Alert } from '@/shared/ui/Alert';
import { AccessLayout } from './AccessLayout';
import { readAccessState } from './accessState';
import { CredentialsForm } from './CredentialsForm';

export function RegisterPage() {
  const { t } = useTranslation('auth');
  const { t: tErrors } = useTranslation('errors');
  const { register } = useSession();
  const navigate = useNavigate();
  const { from } = readAccessState(useLocation().state);
  const [problem, setProblem] = useState<ApiProblem | null>(null);
  usePageTitle(t('register.title'));

  const unavailable = problem?.code === 'registration_unavailable';
  return (
    <AccessLayout
      title={t('register.title')}
      lead={t('register.lead')}
      notice={
        problem && (
          <Alert
            tone="danger"
            announce
            title={t(unavailable ? 'notice.unavailableTitle' : 'notice.problemTitle')}
          >
            {unavailable ? t('notice.unavailableBody') : problemText(problem, tErrors)}
          </Alert>
        )
      }
    >
      <CredentialsForm
        mode="register"
        submitLabel={t('register.submit')}
        onProblem={setProblem}
        onSubmit={async (credentials) => {
          await register(credentials);
          await navigate('/login', { replace: true, state: { from, createdEmail: credentials.email } });
        }}
      />
      <p className="flex flex-wrap gap-x-1 type-small text-text-muted">
        {t('register.switchText')}
        <Link to="/login" state={{ from }} className="font-semibold text-action-text underline">
          {t('register.switchLink')}
        </Link>
      </p>
    </AccessLayout>
  );
}
