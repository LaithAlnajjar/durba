/** `2026-10` as "October 2026". */
export const monthYear = (month: string) =>
  new Date(`${month}-15`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

/** A date as "4 Dec 2026". */
export const shortDate = (date: string) =>
  new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const inDays = (days: number) => (days === 1 ? 'tomorrow' : `in ${days} days`);
