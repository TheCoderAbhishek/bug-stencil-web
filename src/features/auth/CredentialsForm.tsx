import { useRef, useState, type SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { CredentialsRequest } from '@/shared/api/contract';
import { toProblem, type ApiProblem } from '@/shared/api/problem';
import { Button } from '@/shared/ui/Button';
import { PasswordField, TextField } from '@/shared/ui/Field';
import { checkCredentials, fromFieldCodes, type CredentialErrors, type CredentialsMode } from './validation';

interface CredentialsFormProps {
  mode: CredentialsMode;
  initialEmail?: string;
  submitLabel: string;
  onSubmit: (credentials: CredentialsRequest) => Promise<void>;
  /** Null when a new try starts. */
  onProblem: (problem: ApiProblem | null) => void;
}

export function CredentialsForm({
  mode,
  initialEmail = '',
  submitLabel,
  onSubmit,
  onProblem,
}: CredentialsFormProps) {
  const { t } = useTranslation('auth');
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<CredentialErrors>({});
  const [sending, setSending] = useState(false);
  const emailInput = useRef<HTMLInputElement>(null);
  const passwordInput = useRef<HTMLInputElement>(null);

  function showErrors(next: CredentialErrors) {
    setErrors(next);
    if (next.email) emailInput.current?.focus();
    else if (next.password) passwordInput.current?.focus();
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (sending) return;
    onProblem(null);
    const found = checkCredentials(mode, email, password);
    showErrors(found);
    if (found.email || found.password) return;

    setSending(true);
    try {
      await onSubmit({ email: email.trim(), password });
    } catch (error) {
      const problem = toProblem(error);
      if (problem.code === 'validation_failed') showErrors(fromFieldCodes(problem.fieldCodes, password));
      else onProblem(problem);
      setSending(false);
    }
  }

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
      <TextField
        ref={emailInput}
        label={t('field.email')}
        type="email"
        name="email"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        placeholder={t('field.emailPlaceholder')}
        required
        value={email}
        error={errors.email && t(`error.${errors.email}`)}
        onChange={(event) => {
          setEmail(event.target.value);
          setErrors((current) => ({ ...current, email: undefined }));
        }}
      />
      <PasswordField
        ref={passwordInput}
        label={t('field.password')}
        name="password"
        autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
        hint={mode === 'register' ? t('field.passwordHint') : undefined}
        required
        value={password}
        error={errors.password && t(`error.${errors.password}`)}
        onChange={(event) => {
          setPassword(event.target.value);
          setErrors((current) => ({ ...current, password: undefined }));
        }}
      />
      <Button type="submit" loading={sending}>
        {submitLabel}
      </Button>
    </form>
  );
}
