import { Lantern, Plant } from '@/shared/town';

/** A lantern on the wall beside the door, on an arm that reaches in towards it. */
export function DoorLantern({ side, lit }: { side: 'left' | 'right'; lit: boolean }) {
  return (
    <svg viewBox="0 0 30 40" className="door-lantern" data-side={side} aria-hidden="true">
      <rect x="1" y="3" width="4" height="13" rx="1" fill="var(--trim)" />
      <Lantern x={17} y={14} lit={lit} size={1.1} />
    </svg>
  );
}

/** A potted plant on the pavement, one each side of the door. */
export function DoorPlant({ side }: { side: 'left' | 'right' }) {
  return (
    <svg viewBox="-16 -36 32 36" className="door-plant" data-side={side} aria-hidden="true">
      <Plant
        x={0}
        ground={0}
        kind={side === 'left' ? 'flowers' : 'bush'}
        seed={side === 'left' ? 4 : 9}
      />
    </svg>
  );
}
