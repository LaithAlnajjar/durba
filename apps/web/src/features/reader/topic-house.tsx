'use client';

import { isRead, type WrittenChapter } from '@/shared/progress/chapters';
import { useProgress } from '@/shared/progress/progress';
import { arch, Cornice, Door, Glow, Parapet, Plant, type RoofKind, RoofProp } from '@/shared/town';

const W = 150;
const ROOFS: RoofKind[] = ['plain', 'tank', 'dish', 'dome', 'pergola', 'line'];
const DOORS = ['#2f9184', '#b0573d', '#c28c3c', '#4f78b5', '#7c9650'];

type Chapter = Pick<WrittenChapter, 'topic' | 'slug' | 'sections'>;

/**
 * A topic as a small house: one window for each written chapter, lit once you've read it. The door's
 * fanlight glows once every chapter is read. With nothing written yet, its one window stays shut.
 */
export function TopicHouse({
  chapters,
  index,
  className = 'topic-house',
}: {
  chapters: Chapter[];
  /** Its place in the list, so neighbours differ. */
  index: number;
  className?: string;
}) {
  const { state, chapters: read } = useProgress();
  const lit = chapters.map((c) => state === 'ready' && isRead(c, read));
  const count = lit.filter(Boolean).length;
  const windows = lit.length > 0 ? lit : [false];
  const rows = Math.ceil(windows.length / 3);
  const wall = `var(--wall-${(index % 5) + 1})`;
  const sill = (row: number) => 62 + row * 54;
  const ground = sill(rows - 1) + 76;
  const roof = ROOFS[index % ROOFS.length] ?? 'plain';
  const labelled = state === 'ready' && chapters.length > 0;

  return (
    <svg
      viewBox={`0 -50 ${W} ${ground + 50}`}
      className={className}
      role={labelled ? 'img' : undefined}
      aria-label={labelled ? `${count} of ${chapters.length} read` : undefined}
      aria-hidden={labelled ? undefined : true}
    >
      <RoofProp kind={roof} x={0} w={W} top={0} wall={wall} seed={index * 5 + 3} />
      <path d={`M0 0h${W}V${ground}H0z`} fill={wall} />
      {roof === 'plain' && <Parapet x={0} y={0} w={W} />}
      <Cornice x={0} y={2} w={W} />
      {windows.map((on, i) => {
        const row = Math.floor(i / 3);
        const inRow = Math.min(3, windows.length - row * 3);
        const column = (i % 3) + (3 - inRow) / 2;
        return (
          <SmallWindow
            // biome-ignore lint/suspicious/noArrayIndexKey: one window per chapter, always in order
            key={i}
            x={14 + column * 44}
            sill={sill(row)}
            lit={on}
            wall={wall}
          />
        );
      })}
      <rect x="0" y={ground - 12} width={W} height="12" fill="var(--trim-dark)" />
      <Door
        x={53}
        ground={ground}
        w={44}
        h={58}
        colour={DOORS[index % DOORS.length] ?? 'var(--wood)'}
        lit={count > 0 && count === chapters.length}
      />
      {index % 3 === 1 && <Plant x={24} ground={ground - 5} size={0.9} seed={index + 2} />}
    </svg>
  );
}

/** A plain arched window, sized for a small house: no stone frame, so neighbours fit. */
function SmallWindow({
  x,
  sill,
  lit,
  wall,
}: {
  x: number;
  sill: number;
  lit: boolean;
  wall: string;
}) {
  const w = 34;
  const h = 40;
  const cx = x + w / 2;
  return (
    <g>
      {lit && <Glow cx={cx} cy={sill - h / 2} r={h * 0.75} strength={0.6} />}
      <path d={arch(x - 2.5, sill, w + 5, h + 2.5)} fill="var(--trim)" />
      <path
        className="pane"
        d={arch(x, sill, w, h)}
        fill={lit ? 'var(--read)' : 'var(--window-dark)'}
      />
      <path
        d={`M${cx} ${sill}V${sill - h}M${x} ${sill - h + w / 2}H${x + w}`}
        stroke={wall}
        strokeWidth="2.5"
      />
      <rect x={x - 5} y={sill} width={w + 10} height="5" fill="var(--trim-dark)" />
    </g>
  );
}
