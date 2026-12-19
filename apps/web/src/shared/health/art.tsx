import type { ReactNode } from 'react';

/*
 * Night gym's drawings: flat shapes with round corners, in the theme's own colours, so they work by
 * night and by day. Coral is training, sand is calories, blue is protein, as everywhere else in
 * Health. They are pictures only, so screen readers skip them.
 */

function Art({
  viewBox,
  className,
  children,
}: {
  viewBox: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <svg viewBox={viewBox} aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

/** The track Today opens with: calories outside, protein inside. */
export function TrackArt({ className }: { className?: string }) {
  const lane = { fill: 'none', strokeWidth: 10 };
  return (
    <Art viewBox="0 0 240 96" className={className}>
      <rect x="24" y="12" width="192" height="72" rx="36" stroke="var(--control)" {...lane} />
      <rect x="44" y="28" width="152" height="40" rx="20" stroke="var(--control)" {...lane} />
      <path d="M120 84H60a36 36 0 0 1 0-72h60" stroke="var(--kcal)" {...lane} />
      <path d="M120 68H64a20 20 0 0 1 0-40h56" stroke="var(--protein)" {...lane} />
      <path d="M120 4v88" stroke="var(--ink)" strokeWidth="2" strokeDasharray="4 3" />
    </Art>
  );
}

/** A bathroom scale, with a weight in its window. */
export function ScaleArt({ className, digits = '80.0' }: { className?: string; digits?: string }) {
  return (
    <Art viewBox="60 4 120 92" className={className}>
      <rect x="78" y="10" width="84" height="80" rx="16" fill="var(--control)" />
      <rect x="96" y="22" width="48" height="22" rx="5" fill="var(--page)" />
      <text
        x="120"
        y="39"
        textAnchor="middle"
        fill="var(--kcal-text)"
        fontFamily="var(--font-display)"
        fontSize="15"
        fontWeight="700"
      >
        {digits}
      </text>
      <ellipse cx="102" cy="68" rx="11" ry="14" fill="var(--muscle)" />
      <ellipse cx="138" cy="68" rx="11" ry="14" fill="var(--muscle)" />
    </Art>
  );
}

/** A loaded bar: two plates a side. */
export function BarArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 240 96" className={className}>
      <path d="M20 48h200" stroke="var(--muted)" strokeWidth="5" strokeLinecap="round" />
      {[44, 58, 182, 168].map((x, i) => (
        <rect
          key={x}
          x={x - 6}
          y={i % 2 ? 24 : 12}
          width="12"
          height={i % 2 ? 48 : 72}
          rx="3"
          fill="var(--train)"
        />
      ))}
      <rect x="66" y="40" width="6" height="16" rx="1" fill="var(--muted)" />
      <rect x="154" y="40" width="6" height="16" rx="1" fill="var(--muted)" />
    </Art>
  );
}

/** The gym at night: a lit sign, a warm window with the rack in it, and the door. */
export function GymArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 320 190" className={className}>
      {[
        [28, 22],
        [64, 44],
        [250, 18],
        [298, 52],
        [36, 70],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="var(--muted)" opacity="0.6" />
      ))}
      <circle cx="276" cy="30" r="11" fill="var(--kcal-dim)" />
      <circle cx="281" cy="26" r="9" fill="var(--raised)" />
      <rect x="0" y="176" width="320" height="4" rx="2" fill="var(--line)" />
      {/* The building, with its roof. */}
      <rect x="40" y="72" width="240" height="104" rx="6" fill="var(--control)" />
      <rect x="32" y="64" width="256" height="12" rx="4" fill="var(--muscle)" />
      {/* The sign on the roof. */}
      <path d="M128 52v12M192 52v12" stroke="var(--muscle)" strokeWidth="3" />
      <g className="art-glow">
        <rect
          x="106"
          y="26"
          width="108"
          height="30"
          rx="9"
          fill="var(--page)"
          stroke="var(--train)"
          strokeWidth="2.5"
        />
        <text
          x="160"
          y="48"
          textAnchor="middle"
          fill="var(--train)"
          fontFamily="var(--font-display)"
          fontSize="20"
          fontWeight="700"
          letterSpacing="3"
        >
          GYM
        </text>
      </g>
      {/* The window, lit from inside: a rack with a loaded bar, and a bench. */}
      <rect x="58" y="88" width="160" height="72" rx="4" fill="var(--page)" />
      <rect x="58" y="88" width="160" height="72" rx="4" fill="var(--kcal)" opacity="0.16" />
      <rect x="150" y="98" width="5" height="62" fill="var(--muscle)" />
      <rect x="194" y="98" width="5" height="62" fill="var(--muscle)" />
      <rect x="138" y="112" width="74" height="4" rx="2" fill="var(--muted)" />
      <rect x="140" y="102" width="7" height="24" rx="2" fill="var(--train)" />
      <rect x="203" y="102" width="7" height="24" rx="2" fill="var(--train)" />
      <rect x="74" y="136" width="52" height="7" rx="3" fill="var(--muscle)" />
      <path d="M80 143v17M120 143v17" stroke="var(--muscle)" strokeWidth="4" />
      <rect x="84" y="152" width="22" height="4" rx="2" fill="var(--muted)" />
      <rect x="82" y="149" width="5" height="10" rx="1.5" fill="var(--muted)" />
      <rect x="103" y="149" width="5" height="10" rx="1.5" fill="var(--muted)" />
      {/* The door, and the lamp over it. */}
      <rect x="232" y="112" width="34" height="64" rx="3" fill="var(--page)" />
      <circle cx="259" cy="146" r="2.2" fill="var(--muted)" />
      <circle cx="249" cy="104" r="3.2" fill="var(--kcal)" className="art-lamp" />
    </Art>
  );
}

/** A plate, with a fork and knife. Empty, or with a meal on it. */
export function PlateArt({ className, full = false }: { className?: string; full?: boolean }) {
  return (
    <Art viewBox="0 0 220 120" className={className}>
      <rect x="30" y="18" width="6" height="84" rx="3" fill="var(--muted)" />
      <path d="M24 18v22a9 9 0 0 0 18 0V18" fill="none" stroke="var(--muted)" strokeWidth="4" />
      <rect x="184" y="18" width="7" height="84" rx="3.5" fill="var(--muted)" />
      <path d="M184 18c9 6 9 30 0 38z" fill="var(--muted)" />
      <circle cx="110" cy="60" r="52" fill="var(--control)" />
      <circle cx="110" cy="60" r="38" fill="var(--page)" />
      {full && (
        <>
          <ellipse cx="98" cy="66" rx="22" ry="16" fill="var(--kcal)" />
          <ellipse cx="94" cy="62" rx="12" ry="7" fill="var(--kcal-dim)" opacity="0.7" />
          <rect x="112" y="40" width="26" height="18" rx="8" fill="var(--train-dim)" />
          <circle cx="126" cy="74" r="8" fill="var(--muscle)" />
          <circle cx="134" cy="66" r="6" fill="var(--muscle)" />
        </>
      )}
    </Art>
  );
}

/** A kitchen scale with a bowl on it. */
export function KitchenScaleArt({
  className,
  digits = '150 g',
}: {
  className?: string;
  digits?: string;
}) {
  return (
    <Art viewBox="0 0 220 120" className={className}>
      <ellipse cx="110" cy="36" rx="30" ry="12" fill="var(--kcal)" />
      <ellipse cx="102" cy="32" rx="12" ry="5" fill="var(--kcal-dim)" opacity="0.8" />
      <path d="M62 38h96a48 34 0 0 1-96 0z" fill="var(--muscle)" />
      <rect x="66" y="74" width="88" height="7" rx="3.5" fill="var(--muted)" />
      <rect x="46" y="80" width="128" height="32" rx="10" fill="var(--control)" />
      <rect x="86" y="88" width="48" height="16" rx="4" fill="var(--page)" />
      <text
        x="110"
        y="100.5"
        textAnchor="middle"
        fill="var(--kcal-text)"
        fontFamily="var(--font-display)"
        fontSize="12"
        fontWeight="700"
      >
        {digits}
      </text>
    </Art>
  );
}

/** A pot on the kitchen scale, steaming. */
export function PotArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 220 120" className={className}>
      <g
        className="art-steam"
        fill="none"
        stroke="var(--muted)"
        strokeWidth="3"
        strokeLinecap="round"
      >
        <path d="M92 22c-5-6 5-10 0-16" />
        <path d="M110 24c-5-6 5-10 0-16" />
        <path d="M128 22c-5-6 5-10 0-16" />
      </g>
      <rect x="58" y="40" width="104" height="8" rx="4" fill="var(--muted)" />
      <rect x="104" y="32" width="12" height="8" rx="3" fill="var(--muted)" />
      <rect x="64" y="46" width="92" height="36" rx="8" fill="var(--train-dim)" />
      <rect x="46" y="52" width="20" height="6" rx="3" fill="var(--muscle)" />
      <rect x="154" y="52" width="20" height="6" rx="3" fill="var(--muscle)" />
      <rect x="46" y="82" width="128" height="30" rx="10" fill="var(--control)" />
      <rect x="86" y="89" width="48" height="16" rx="4" fill="var(--page)" />
      <text
        x="110"
        y="101.5"
        textAnchor="middle"
        fill="var(--kcal-text)"
        fontFamily="var(--font-display)"
        fontSize="12"
        fontWeight="700"
      >
        1,840 g
      </text>
    </Art>
  );
}

/** A nutrition label inside a camera's frame. */
export function LabelArt({ className }: { className?: string }) {
  const corner = {
    fill: 'none',
    stroke: 'var(--kcal)',
    strokeWidth: 4,
    strokeLinecap: 'round',
  } as const;
  return (
    <Art viewBox="0 0 220 120" className={className}>
      <rect x="74" y="10" width="72" height="100" rx="6" fill="var(--page)" />
      <rect x="82" y="18" width="40" height="6" rx="2" fill="var(--ink)" />
      <rect x="82" y="30" width="56" height="2" fill="var(--muscle)" />
      <rect x="82" y="38" width="30" height="8" rx="2" fill="var(--kcal)" />
      <rect x="118" y="38" width="20" height="8" rx="2" fill="var(--kcal)" />
      {[54, 64, 74, 84, 94].map((y, i) => (
        <g key={y}>
          <rect
            x="82"
            y={y}
            width={[34, 26, 30, 22, 28][i]}
            height="4"
            rx="2"
            fill="var(--muscle)"
          />
          <rect
            x="126"
            y={y}
            width="12"
            height="4"
            rx="2"
            fill={i === 1 ? 'var(--protein)' : 'var(--muscle)'}
          />
        </g>
      ))}
      <path d="M62 22V8h14M158 22V8h-14M62 98v14h14M158 98v14h-14" {...corner} />
    </Art>
  );
}

/** A barcode inside a camera's frame, with the line that reads it. */
export function BarcodeArt({ className }: { className?: string }) {
  const bars = [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 3, 1, 2];
  let x = 66;
  return (
    <Art viewBox="0 0 220 120" className={className}>
      <rect x="56" y="26" width="108" height="68" rx="6" fill="var(--page)" />
      {bars.map((w, i) => {
        const at = x;
        x += w * 2 + 2;
        // biome-ignore lint/suspicious/noArrayIndexKey: the bars are only drawn
        return <rect key={i} x={at} y="34" width={w * 2} height="44" fill="var(--ink)" />;
      })}
      <rect x="66" y="82" width="88" height="4" rx="2" fill="var(--muscle)" />
      <path d="M44 60h132" stroke="var(--kcal)" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M44 30V16h14M176 30V16h-14M44 90v14h14M176 90v14h-14"
        fill="none"
        stroke="var(--kcal)"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </Art>
  );
}

/** A plate with a meal and a question over it: what was on it, roughly? */
export function GuessArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 220 120" className={className}>
      <circle cx="96" cy="66" r="48" fill="var(--control)" />
      <circle cx="96" cy="66" r="35" fill="var(--page)" />
      <ellipse cx="86" cy="72" rx="20" ry="15" fill="var(--kcal)" />
      <rect x="98" y="48" width="24" height="16" rx="7" fill="var(--train-dim)" />
      <circle cx="112" cy="80" r="7" fill="var(--muscle)" />
      <rect x="146" y="8" width="56" height="40" rx="14" fill="var(--kcal-dim)" />
      <path d="M156 48l-6 12 16-12z" fill="var(--kcal-dim)" />
      <text
        x="174"
        y="35"
        textAnchor="middle"
        fill="var(--ink)"
        fontFamily="var(--font-display)"
        fontSize="17"
        fontWeight="700"
      >
        ~650
      </text>
    </Art>
  );
}

/** A week on the wall: the days logged, and the check-in day marked. */
export function WeekArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 220 120" className={className}>
      <rect x="34" y="14" width="152" height="94" rx="10" fill="var(--control)" />
      <rect x="34" y="14" width="152" height="20" rx="10" fill="var(--train)" />
      <rect x="34" y="26" width="152" height="8" fill="var(--train)" />
      <rect x="70" y="8" width="6" height="14" rx="3" fill="var(--muted)" />
      <rect x="144" y="8" width="6" height="14" rx="3" fill="var(--muted)" />
      {Array.from({ length: 14 }, (_, i) => {
        const col = i % 7;
        const row = Math.floor(i / 7);
        const fill = i < 10 ? 'var(--kcal)' : 'var(--page)';
        return (
          <rect
            // biome-ignore lint/suspicious/noArrayIndexKey: the days are only drawn
            key={i}
            x={44 + col * 20}
            y={46 + row * 26}
            width="14"
            height="18"
            rx="4"
            fill={fill}
            stroke={i === 13 ? 'var(--ink)' : undefined}
            strokeWidth={i === 13 ? 2 : undefined}
          />
        );
      })}
    </Art>
  );
}

/** A bowl of chalk, before the first set. */
export function ChalkArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 220 120" className={className}>
      {[
        [84, 30, 9],
        [100, 20, 6],
        [124, 26, 8],
        [140, 16, 5],
        [112, 10, 4],
      ].map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="var(--ink)" opacity="0.14" />
      ))}
      <rect
        x="92"
        y="40"
        width="30"
        height="20"
        rx="5"
        fill="var(--ink)"
        transform="rotate(-12 107 50)"
      />
      <path d="M50 56h120a60 44 0 0 1-120 0z" fill="var(--control)" />
      <rect x="44" y="50" width="132" height="10" rx="5" fill="var(--muscle)" />
      <rect x="20" y="108" width="180" height="4" rx="2" fill="var(--line)" />
    </Art>
  );
}
