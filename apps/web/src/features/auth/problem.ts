export type Mode = 'sign-in' | 'register';

export interface Problem {
  field: 'email' | 'password';
  text: string;
}

/** What the form says when the server turns the request down, by status. */
export function problemFor(mode: Mode, status: number): Problem {
  if (status === 403 && mode === 'register')
    return { field: 'email', text: 'New accounts are currently closed.' };
  if (status === 409) return { field: 'email', text: 'This email already has an account.' };
  if (status === 400 && mode === 'register')
    return { field: 'email', text: 'Check the email address, then try again.' };
  if (status === 400 || status === 401)
    return { field: 'password', text: 'Email or password is incorrect.' };
  if (status === 429)
    return { field: 'password', text: 'Too many attempts. Wait a minute, then try again.' };
  return { field: 'password', text: SERVER_PROBLEM };
}

/** For a 5xx, or anything else the form doesn't expect: the fault is ours, not theirs. */
export const SERVER_PROBLEM = 'Something went wrong on our side. Try again in a moment.';

/** When the request never got an answer. */
export const NETWORK_PROBLEM =
  'Can’t reach Durba right now. Check your connection, then try again.';
