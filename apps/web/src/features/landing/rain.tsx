'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import {
  ArchedWindow,
  Door,
  FarRooftops,
  FlowerBox,
  Glow,
  type RoofKind,
  RoofProp,
  Screen,
  StreetLamp,
} from '@/shared/town';
import { HEIGHTS, VISITS, waterAfter } from './roofs';

const PAUSE = 1800;
const LAST = VISITS.length + 1;

/**
 * The question, answered one roof at a time. Plays once, from when it first comes into view, until
 * you take over.
 */
export function Rain({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(0);
  const [seen, setSeen] = useState(false);
  const [playing, setPlaying] = useState(true);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    });
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !seen) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      setStep(LAST);
      return;
    }
    if (step === LAST) return setPlaying(false);
    const timer = setTimeout(() => setStep(step + 1), PAUSE);
    return () => clearTimeout(timer);
  }, [playing, seen, step]);

  function go(to: number) {
    setPlaying(false);
    setStep(to);
  }

  const done = step === LAST;
  const here = VISITS[step - 1];
  const walked = VISITS.slice(0, step);
  return (
    <div className="rain" ref={box}>
      <Drops />
      <div className="rain-words">{children}</div>
      <div
        className="rain-skyline"
        role="img"
        aria-label={`Seven houses, ${HEIGHTS.join(', ')} high`}
      >
        <Town />
        {HEIGHTS.map((height, house) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: houses never move
            key={house}
            data-here={here?.house === house || undefined}
            style={
              {
                '--height': height,
                '--water': walked.find((v) => v.house === house)?.holds ?? 0,
                '--wall': `var(--wall-${[4, 1, 2, 5, 1, 4, 2][house]})`,
              } as CSSProperties
            }
          >
            <span className="rain-water" />
            <House height={height} house={house} />
          </div>
        ))}
        <svg viewBox="-50 -10 140 170" className="rain-lamp" aria-hidden="true">
          <StreetLamp x={0} ground={160} h={140} />
        </svg>
      </div>
      <div className="rain-steps">
        <p className="rain-total">
          <strong>{waterAfter(step)}</strong> {done ? 'in all' : 'so far'}
        </p>
        <p className="rain-say" aria-live={playing ? 'off' : 'polite'}>
          {done
            ? 'Seven, found in one walk. The trick is called two pointers.'
            : (here?.say ?? 'Walk in from both ends, one roof at a time.')}
        </p>
        <div className="flex gap-2">
          <button type="button" className="rain-button" onClick={() => go(done ? 1 : step + 1)}>
            {done ? 'Again' : 'Next roof'}
          </button>
          <button
            type="button"
            className="rain-button rain-back"
            disabled={step === 0}
            onClick={() => go(step - 1)}
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
}

const LIT = new Set(['0-0-1', '0-2-0', '2-1-0', '4-0-0', '4-2-1', '4-3-0', '5-0-0', '6-0-1']);

/** What each house has besides windows. Floors count from the top. */
const DETAIL: Record<
  number,
  { door?: boolean; roof?: RoofKind; boxes?: string[]; screen?: string; balcony?: number }
> = {
  0: { door: true, roof: 'tank', boxes: ['1-0'] },
  2: { screen: '0-1', boxes: ['1-0'] },
  3: { boxes: ['0-0', '0-1'] },
  4: { door: true, roof: 'pergola', screen: '1-0', balcony: 2 },
  5: { boxes: ['0-1'] },
  6: { door: true, roof: 'line' },
};

function House({ height, house }: { height: number; house: number }) {
  if (height === 0) return null;
  const detail = DETAIL[house] ?? {};
  return (
    <span className="rain-house">
      {detail.roof && (
        <svg viewBox="0 -64 194 64" className="rain-roof" aria-hidden="true">
          <RoofProp kind={detail.roof} x={0} w={194} top={0} wall="var(--wall)" seed={house * 13} />
        </svg>
      )}
      {Array.from({ length: height }, (_, floor) => {
        const ground = detail.door && floor === height - 1;
        return (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: floors never move
            key={floor}
            className={ground ? 'ground' : undefined}
            data-balcony={detail.balcony === floor || undefined}
          >
            {ground && <RainDoor lit={house !== 6} />}
            {[0, 1].map((side) =>
              ground && side === 0 ? null : (
                <RainWindow
                  key={side}
                  lit={LIT.has(`${house}-${floor}-${side}`)}
                  box={detail.boxes?.includes(`${floor}-${side}`)}
                  screen={detail.screen === `${floor}-${side}`}
                />
              ),
            )}
          </span>
        );
      })}
    </span>
  );
}

function RainWindow({ lit, box, screen }: { lit: boolean; box?: boolean; screen?: boolean }) {
  return (
    <svg viewBox="-8 -8 42 56" className="win" aria-hidden="true">
      {screen ? (
        <Screen x={-4} y={-1} w={34} h={44} lit={lit} />
      ) : (
        <ArchedWindow x={0} sill={42} w={26} h={42} lit={lit} wall="var(--wall)" />
      )}
      {box && <FlowerBox x={-5} y={47} w={36} seed={lit ? 3 : 5} />}
    </svg>
  );
}

function RainDoor({ lit }: { lit: boolean }) {
  return (
    <svg viewBox="-16 -14 92 80" className="door" aria-hidden="true">
      <Door x={0} ground={66} w={40} h={64} colour="var(--wood)" lit={lit} lantern="right" />
    </svg>
  );
}

/** The town behind the seven houses, and the moon over it at night. */
function Town() {
  return (
    <>
      <svg
        viewBox="0 0 1360 300"
        preserveAspectRatio="xMidYMax slice"
        className="rain-far"
        aria-hidden="true"
      >
        <FarRooftops width={1360} ground={300} height={290} seed={21} near={false} />
        <FarRooftops width={1360} ground={300} height={215} seed={8} near />
      </svg>
      <svg viewBox="-60 -60 120 120" className="rain-moon night-only" aria-hidden="true">
        <Glow cx={0} cy={0} r={58} strength={0.6} />
        <circle r="17" fill="#e6ede4" />
        <circle cx="7" cy="-4" r="14.5" fill="var(--sky)" />
      </svg>
    </>
  );
}

const WIDTH = 1360;
const HEIGHT = 900;
/** Scattered but always the same, so the server and the browser draw the same rain. */
const DROPS = Array.from({ length: 75 }, (_, i) => {
  const [x, y, length] = [(i * 547) % WIDTH, (i * 389 + i * i * 7) % HEIGHT, 20 + ((i * 11) % 26)];
  return `M${x} ${y}l-5 ${length}`;
}).join('');

/** Two copies, one above the other, so the fall can repeat without a seam. */
function Drops() {
  return (
    <svg
      className="rain-drops"
      viewBox={`0 0 ${WIDTH} ${HEIGHT * 2}`}
      width={WIDTH}
      height={HEIGHT * 2}
      aria-hidden="true"
    >
      <path d={DROPS} />
      <path d={DROPS} transform={`translate(0 ${HEIGHT})`} />
    </svg>
  );
}
