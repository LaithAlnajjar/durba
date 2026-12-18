/**
 * Pieces of the town, drawn in SVG user units: windows, doors, lanterns, plants and roofs. Colours
 * come from the theme, and parts that only make sense at night or by day carry `night-only` or
 * `day-only`. Everything that scatters uses a seed, so the server and the browser draw the same.
 */

export { FlowerBox, Plant, Vine } from './foliage';
export { arch, dots, Glow, seeded, star } from './geometry';
export { ArchedWindow, Door, Lantern, Railing, Screen } from './openings';
export { Cornice, FarRooftops, Parapet, type RoofKind, RoofProp, StreetLamp } from './roofs';
