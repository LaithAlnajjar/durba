/** The walkthrough on the landing page: how much rain stays between seven houses. */
export const HEIGHTS = [3, 0, 2, 1, 4, 1, 2];

export interface Visit {
  house: number;
  holds: number;
  say: string;
}

/** The same order and amounts as the guide's `trap-rain` algorithm. A test compares the two. */
export const VISITS: Visit[] = [
  { house: 0, holds: 0, say: 'The first house. Nothing stands to its left, so no water stays.' },
  { house: 6, holds: 0, say: 'Now from the right. Nothing stands beside the last house either.' },
  {
    house: 5,
    holds: 1,
    say: 'The wall to its right is 2 high. This house is 1 high, so it holds 1.',
  },
  { house: 4, holds: 0, say: 'The tallest of all. Water runs off on both sides.' },
  { house: 1, holds: 3, say: 'Tallest on the left: 3. This gap is 0 high, so it holds 3.' },
  { house: 2, holds: 1, say: 'The same wall on the left. This house is 2 high, so it holds 1.' },
  { house: 3, holds: 2, say: 'This one is only 1 high, so it holds 2.' },
];

export const waterAfter = (steps: number) =>
  VISITS.slice(0, steps).reduce((sum, { holds }) => sum + holds, 0);

/** Days until a question comes back, if you know it every time. */
export const WAITS = [4, 8, 16];
