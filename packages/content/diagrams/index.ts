import type { Diagram } from '../src/diagram';
import { designs } from './designs';

/** Every drawing, by the id a guide uses. */
export const diagrams: Record<string, Diagram> = { ...designs };
