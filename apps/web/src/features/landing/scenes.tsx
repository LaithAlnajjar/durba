import Link from 'next/link';
import type { CSSProperties } from 'react';
import { LogoMark } from '@/shared/logo';
import {
  ArchedWindow,
  Cornice,
  Door,
  FlowerBox,
  Lantern,
  Plant,
  Railing,
  RoofProp,
  StreetLamp,
} from '@/shared/town';

const UNIT = 62;
const GROUND = 330;
const WALL = 150;

/** One roof from the question, between its two walls, with the water it holds. */
export function OneRoof() {
  const top = (h: number) => GROUND - h * UNIT;
  const level = top(3);
  return (
    <div className="one-roof">
      <svg
        viewBox="-20 0 490 350"
        role="img"
        aria-label="A roof of height 1, between walls of height 3 and 4, holds 2 units of water"
      >
        {/* Water first, so the walls on each side hide its edges. */}
        <rect x={WALL} y={level} width={WALL} height={top(1) - level} fill="var(--water)" />
        <path d={`M${WALL} ${level + 2}h${WALL}`} stroke="var(--water-light)" strokeWidth="4" />
        <path
          d={`M${WALL + 20} ${level + 34}q12 -6 24 0t24 0M${WALL + 80} ${level + 70}q12 -6 24 0t24 0`}
          fill="none"
          stroke="var(--water-light)"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.7"
        />

        <Block x={0} height={3} wall="var(--wall-4)" seed={3} roof="tank" />
        <Block x={WALL} height={1} wall="var(--wall-5)" seed={5} />
        <Block x={WALL * 2} height={4} wall="var(--wall-2)" seed={8} roof="dome" />

        {/* How high the water can rise: the lower of the two walls. */}
        <path
          d={`M${WALL - 14} ${level}H${WALL * 2 + 14}`}
          stroke="var(--heading)"
          strokeWidth="2.5"
          strokeDasharray="7 6"
        />
        <text
          x={WALL * 1.5}
          y={(level + top(1)) / 2 + 20}
          textAnchor="middle"
          className="one-roof-water"
        >
          2
        </text>
        <Height x={-6} from={GROUND} to={top(3)} n={3} />
        <Height x={WALL * 3 + 6} from={GROUND} to={top(4)} n={4} side="right" />
        <rect x="-20" y={GROUND} width="490" height="20" fill="var(--pavement)" />
      </svg>
    </div>
  );
}

/** A house in the question: one floor for each unit of height. */
function Block({
  x,
  height,
  wall,
  seed,
  roof,
}: {
  x: number;
  height: number;
  wall: string;
  seed: number;
  roof?: 'tank' | 'dome';
}) {
  const top = GROUND - height * UNIT;
  return (
    <g>
      {roof && <RoofProp kind={roof} x={x + 10} w={WALL - 20} top={top} wall={wall} seed={seed} />}
      <path d={`M${x} ${top}h${WALL}V${GROUND}H${x}z`} fill={wall} />
      <Cornice x={x + 4} y={top + 1} w={WALL - 8} />
      {Array.from({ length: height - 1 }, (_, floor) => {
        const sill = GROUND - UNIT * (floor + 1) - 12;
        return (
          <g key={sill}>
            {[0, 1].map((c) => (
              <ArchedWindow
                key={c}
                x={x + 30 + c * 62}
                sill={sill}
                w={28}
                h={38}
                lit={(floor + c + seed) % 3 !== 0}
                wall={wall}
              />
            ))}
            {(floor + seed) % 2 ? (
              <FlowerBox x={x + 48} y={sill + 4} w={54} seed={seed + floor} />
            ) : (
              <Railing x={x + 18} y={sill + 3} w={WALL - 36} h={12} />
            )}
          </g>
        );
      })}
      <rect x={x} y={GROUND - 10} width={WALL} height="10" fill="var(--trim-dark)" />
      {height > 1 ? (
        <Door
          x={x + WALL / 2 - 20}
          ground={GROUND}
          w={40}
          h={UNIT - 14}
          colour="var(--wood)"
          lit={false}
        />
      ) : (
        <>
          {[0, 2].map((c) => (
            <ArchedWindow
              key={c}
              x={x + 22 + c * 40}
              sill={GROUND - 16}
              w={26}
              h={34}
              lit={false}
              wall={wall}
            />
          ))}
          <rect
            x={x + WALL / 2 - 17}
            y={GROUND - 46}
            width="34"
            height="30"
            rx="2"
            fill="var(--sign)"
            stroke="var(--on-sign)"
            strokeWidth="2"
          />
          <text x={x + WALL / 2} y={GROUND - 22} textAnchor="middle" className="one-roof-plaque">
            {height}
          </text>
        </>
      )}
    </g>
  );
}

/** A height marked beside a wall, like a level on a survey. */
function Height({
  x,
  from,
  to,
  n,
  side = 'left',
}: {
  x: number;
  from: number;
  to: number;
  n: number;
  side?: 'left' | 'right';
}) {
  const tick = side === 'left' ? -8 : 8;
  return (
    <g className="one-roof-height">
      <path d={`M${x} ${from - 4}V${to}M${x} ${to}h${tick}M${x} ${from - 4}h${tick}`} />
      <text x={x + tick * 1.8} y={(from + to) / 2 + 9} textAnchor="middle">
        {n}
      </text>
    </g>
  );
}

/**
 * One return in the spaced schedule, as a house. Each time you still know it another window lights,
 * until the whole house is lit: it's yours.
 */
export function Visit({
  when,
  what,
  wait = 0,
  lit,
}: {
  when: string;
  what: string;
  wait?: number;
  /** Windows lit, of four. */
  lit: number;
}) {
  const wall = `var(--wall-${(lit % 5) + 1})`;
  const all = lit >= 4;
  return (
    <li style={{ '--wait': wait } as CSSProperties}>
      <svg viewBox="-10 0 140 170" aria-hidden="true">
        <RoofProp
          kind={all ? 'pergola' : 'plain'}
          x={0}
          w={120}
          top={40}
          wall={wall}
          seed={lit * 3}
        />
        <path d="M0 40h120v130H0z" fill={wall} />
        <Cornice x={2} y={41} w={116} />
        {[0, 1, 2, 3].map((i) => (
          <ArchedWindow
            key={i}
            x={i % 2 ? 72 : 22}
            sill={i < 2 ? 110 : 152}
            w={26}
            h={36}
            lit={i < lit}
            wall={wall}
          />
        ))}
        {all && <FlowerBox x={60} y={114} w={50} seed={4} />}
        <rect x="0" y="162" width="120" height="8" fill="var(--trim-dark)" />
        {all && <Lantern x={56} y={128} lit />}
        {all && <Plant x={6} ground={166} kind="flowers" seed={6} size={0.8} />}
      </svg>
      <div>
        <strong>{when}</strong>
        <span>{what}</span>
      </div>
    </li>
  );
}

/** A hint, pinned to the corner of the code it leads to. */
export function Hint() {
  return (
    <aside className="landing-hint" aria-label="A hint">
      <small>First hint</small>
      <p>What decides how much water stands above one roof? Look at the walls on each side.</p>
    </aside>
  );
}

/** The end of the street: the name, what it means, and the ways in. */
export function LandingFooter({ start }: { start: string }) {
  return (
    <footer className="landing-footer">
      <svg viewBox="0 0 1200 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <Plant x={60} ground={120} kind="olive" size={1.1} seed={2} />
        <StreetLamp x={300} ground={120} h={110} />
        <Plant x={560} ground={120} kind="flowers" seed={7} />
        <Plant x={600} ground={120} seed={3} size={0.9} />
        <StreetLamp x={860} ground={120} h={110} />
        <Plant x={1120} ground={120} kind="olive" size={0.95} seed={9} />
      </svg>
      <div>
        <p className="landing-mark">
          <LogoMark />
          <span>
            Durba{' '}
            <span lang="ar" dir="rtl">
              دُرْبَة
            </span>
          </span>
        </p>
        <p>Skill that comes from doing something again and again.</p>
        <nav aria-label="Start">
          <Link href={start}>First guide</Link>
          <Link href="/roadmap">Roadmap</Link>
          <Link href="/problems">Problems</Link>
          <Link href="/design">System design</Link>
          <Link href="/login">Sign in</Link>
        </nav>
      </div>
    </footer>
  );
}
