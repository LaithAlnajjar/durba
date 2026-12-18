import type { WeightUnit } from '@lt/shared';

const IN_KG: Record<WeightUnit, number> = { kg: 1, lb: 0.45359237 };

export const convert = (weight: number, from: WeightUnit, to: WeightUnit): number =>
  from === to ? weight : (weight * IN_KG[from]) / IN_KG[to];

/** To one decimal, which is finer than any plate. */
export const tidy = (weight: number): number => Math.round(weight * 10) / 10;
