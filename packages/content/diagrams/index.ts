import type { Diagram } from '../src/diagram';
import { classes } from './classes';
import { dataDrawings } from './data';
import { designs } from './designs';
import { growth } from './growth';
import { messages } from './messages';
import { requests } from './requests';

/** Every drawing, by the id a guide uses. */
export const diagrams: Record<string, Diagram> = {
  ...designs,
  ...requests,
  ...dataDrawings,
  ...growth,
  ...messages,
  ...classes,
};
