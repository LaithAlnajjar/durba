import type { AttemptResult } from '@lt/shared';

export const resultNames: Record<AttemptResult, string> = {
  solved: 'Solved it',
  helped: 'Needed help',
  attempted: 'Did not finish',
};
