/** What one access page tells the other through the browser's history. It never appears in the address. */
export interface AccessState {
  /** Page to open after signing in. */
  from?: string;
  /** Email of the account that was just created. */
  createdEmail?: string;
  /** The session ended while the app was open. */
  ended?: boolean;
}

export function readAccessState(state: unknown): AccessState {
  return typeof state === 'object' && state !== null ? state : {};
}
