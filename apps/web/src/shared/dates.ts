/** `2026-10` as "October 2026". */
export const monthYear = (month: string) =>
  new Date(`${month}-15`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
