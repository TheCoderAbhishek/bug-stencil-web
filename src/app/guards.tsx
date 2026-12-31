import { useTranslation } from 'react-i18next';
import { Navigate, Outlet, useLocation } from 'react-router';
import { readAccessState, type AccessState } from '@/features/auth/accessState';
import { SessionProvider, useSession } from '@/shared/api/session';
import { LoadingText } from '@/shared/ui/Skeleton';
import { UnexpectedPage } from './pages/ErrorPages';
import { PlatePage } from './PlatePage';

function Waiting() {
  const { t } = useTranslation();
  return (
    <PlatePage>
      <LoadingText>{t('loading')}</LoadingText>
    </PlatePage>
  );
}

export function SessionLayout() {
  return (
    <SessionProvider>
      <Outlet />
    </SessionProvider>
  );
}

/** Pages for developers. Everybody else goes to the sign-in page and comes back afterwards. */
export function RequireAccount() {
  const { state, retry } = useSession();
  const location = useLocation();
  if (state.status === 'loading') return <Waiting />;
  if (state.status === 'failed') return <UnexpectedPage problem={state.problem} onRetry={retry} />;
  if (state.user) return <Outlet />;
  const access: AccessState = { from: location.pathname + location.search, ended: state.ended };
  return <Navigate to="/login" replace state={access} />;
}

/** Sign-in and registration. People who are signed in go straight to their page. */
export function GuestOnly() {
  const { state, retry } = useSession();
  const { from } = readAccessState(useLocation().state);
  if (state.status === 'loading') return <Waiting />;
  if (state.status === 'failed') return <UnexpectedPage problem={state.problem} onRetry={retry} />;
  return state.user ? <Navigate to={from ?? '/app'} replace /> : <Outlet />;
}
