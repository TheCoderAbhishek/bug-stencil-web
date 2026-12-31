import { limits } from '@/shared/lib/score';

export type CredentialsMode = 'signIn' | 'register';
export type EmailError = 'emailRequired' | 'emailInvalid';
export type PasswordError = 'passwordRequired' | 'passwordShort' | 'passwordLong';

export interface CredentialErrors {
  email?: EmailError;
  password?: PasswordError;
}

/** Checks before sending. The service checks again and decides. */
export function checkCredentials(mode: CredentialsMode, email: string, password: string): CredentialErrors {
  const errors: CredentialErrors = {};
  if (email.trim() === '') errors.email = 'emailRequired';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'emailInvalid';

  if (password === '') errors.password = 'passwordRequired';
  else if (mode === 'register' && password.length < limits.password.min) errors.password = 'passwordShort';
  else if (mode === 'register' && password.length > limits.password.max) errors.password = 'passwordLong';
  return errors;
}

/** Field codes from the service, as the form's own messages. */
export function fromFieldCodes(fieldCodes: Record<string, string[]>, password: string): CredentialErrors {
  const errors: CredentialErrors = {};
  if (fieldCodes.email)
    errors.email = fieldCodes.email.includes('required') ? 'emailRequired' : 'emailInvalid';
  if (fieldCodes.password) {
    if (fieldCodes.password.includes('required')) errors.password = 'passwordRequired';
    else errors.password = password.length > limits.password.max ? 'passwordLong' : 'passwordShort';
  }
  return errors;
}
