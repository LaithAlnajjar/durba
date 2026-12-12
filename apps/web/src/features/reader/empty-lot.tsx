import { ArchedWindow, FlowerBox, Plant } from '@/shared/town';

/** A bit of wall with its shutters still closed and a plant by it, for a page with nothing on it yet. */
export function EmptyLot() {
  const wall = 'var(--wall-3)';
  return (
    <div className="empty-lot">
      <svg viewBox="0 0 220 150" aria-hidden="true">
        <path d="M30 20h140v130H30z" fill={wall} />
        <rect x="26" y="14" width="148" height="8" fill="var(--trim)" />
        <ArchedWindow x={83} sill={100} w={34} h={52} lit={false} wall={wall} />
        <FlowerBox x={78} y={106} w={44} seed={9} />
        <rect x="30" y="138" width="140" height="12" fill="var(--trim-dark)" />
        <Plant x={196} ground={150} size={1.3} kind="olive" seed={4} />
      </svg>
    </div>
  );
}
