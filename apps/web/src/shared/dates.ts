/** `2026-10` as "October 2026". */
export const monthYear = (month: string) =>
  new Date(`${month}-15`).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

/** A date as "4 Dec 2026". */
export const shortDate = (date: string) =>
  new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** A date as "4 December". */
export const dayAndMonth = (date: string) =>
  new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });

export const inDays = (days: number) => (days === 1 ? 'tomorrow' : `in ${days} days`);
