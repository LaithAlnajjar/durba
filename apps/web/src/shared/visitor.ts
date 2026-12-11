/**
 * Pages are the same for everyone, so they are built ahead of time. `proxy.ts` keeps this cookie in step
 * with the session, and a script in <head> turns a missing one into `data-visitor` before anything is
 * drawn. It only decides what to show: the API checks the session itself.
 */
export const SIGNED_IN_COOKIE = 'lt_signed_in';

/** True when nobody is signed in. Only known in the browser. */
export const isVisitor = () => 'visitor' in document.documentElement.dataset;

export function markVisitor(): void {
  document.documentElement.dataset.visitor = '';
}
