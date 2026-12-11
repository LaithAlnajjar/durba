'use client';

import { type CSSProperties, type ReactNode, useEffect, useState } from 'react';
import { HEIGHTS, VISITS, waterAfter } from './roofs';

const PAUSE = 1800;
const LAST = VISITS.length + 1;

/** The question from the headline, answered one roof at a time. Plays once until you take over. */
export function Rain({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      setStep(LAST);
      return;
    }
    if (step === LAST) return setPlaying(false);
    const timer = setTimeout(() => setStep(step + 1), PAUSE);
    return () => clearTimeout(timer);
  }, [playing, step]);

  function go(to: number) {
    setPlaying(false);
    setStep(to);
  }

  const done = step === LAST;
  const here = VISITS[step - 1];
  const seen = VISITS.slice(0, step);
  return (
    <div className="rain">
      <Drops />
      <div className="rain-words">{children}</div>
      <div
        className="rain-skyline"
        role="img"
        aria-label={`Seven houses, ${HEIGHTS.join(', ')} high`}
      >
        {HEIGHTS.map((height, house) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: houses never move
            key={house}
            data-here={here?.house === house || undefined}
            style={
              {
                '--height': height,
                '--water': seen.find((v) => v.house === house)?.holds ?? 0,
                '--wall': `var(--wall-${[4, 1, 2, 5, 1, 4, 2][house]})`,
              } as CSSProperties
            }
          >
            <span className="rain-water" />
            <House height={height} house={house} />
          </div>
        ))}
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

function House({ height, house }: { height: number; house: number }) {
  if (height === 0) return null;
  return (
    <span className="rain-house">
      {Array.from({ length: height }, (_, floor) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: floors never move
        <span key={floor}>
          {[0, 1].map((side) => (
            <span
              key={side}
              className="arch"
              data-lit={LIT.has(`${house}-${floor}-${side}`) || undefined}
            />
          ))}
        </span>
      ))}
    </span>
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
