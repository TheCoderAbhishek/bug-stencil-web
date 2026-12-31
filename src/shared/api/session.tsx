import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { forgetCsrfToken, http, loadSession, onSignedOut } from './client';
import type { AccountDto, CredentialsRequest } from './contract';
import { ApiProblem, toProblem } from './problem';

export type SessionState =
  | { status: 'loading' }
  | { status: 'failed'; problem: ApiProblem }
  /** "ended" is true when the service closed a session that was open in this tab. */
  | { status: 'ready'; user: AccountDto | null; ended: boolean };

interface Session {
  state: SessionState;
  retry: () => void;
  register: (credentials: CredentialsRequest) => Promise<void>;
  signIn: (credentials: CredentialsRequest) => Promise<void>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ status: 'loading' });

  const load = useCallback(async () => {
    try {
      const { user } = await loadSession();
      setState({ status: 'ready', user, ended: false });
    } catch (error) {
      setState({ status: 'failed', problem: toProblem(error) });
    }
  }, []);

  useEffect(() => {
    // The state changes only after the service answers.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    return onSignedOut(() =>
      setState((current) =>
        current.status === 'ready' && current.user ? { status: 'ready', user: null, ended: true } : current,
      ),
    );
  }, [load]);

  const session = useMemo<Session>(
    () => ({
      state,
      retry() {
        setState({ status: 'loading' });
        void load();
      },
      async register(credentials) {
        await http.post('/auth/register', credentials);
      },
      async signIn(credentials) {
        try {
          await http.post('/auth/login', credentials);
        } catch (error) {
          // Another tab signed in first. Loading the session shows who it is.
          if (toProblem(error).code !== 'already_signed_in') throw error;
        }
        forgetCsrfToken();
        await load();
      },
      async signOut() {
        try {
          await http.post('/auth/logout');
        } catch (error) {
          if (toProblem(error).code !== 'authentication_required') throw error;
        }
        forgetCsrfToken();
        setState({ status: 'ready', user: null, ended: false });
      },
    }),
    [state, load],
  );

  return <SessionContext value={session}>{children}</SessionContext>;
}

export function useSession(): Session {
  const session = use(SessionContext);
  if (!session) throw new Error('SessionProvider is missing.');
  return session;
}
