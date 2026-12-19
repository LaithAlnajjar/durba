'use client';

import type { Goal, HealthLog } from '@lt/shared';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { currentPhase, targets } from '@/shared/health/energy-rules';
import { localDate } from '@/shared/health/fasting-rules';
import { useHealth } from '@/shared/health/health';

/** As Goal names them. Features don't share code, so the five names are here too. */
const GOAL_NAMES: Record<Goal, string> = {
  lose: 'Lose fat',
  build: 'Build muscle',
  both: 'Both at once',
  maintain: 'Maintain',
  race: 'Train for a race',
};

const number = new Intl.NumberFormat('en');
const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const dayText = (date: string) => DAY.format(new Date(date));
const weekday = (day: number) =>
  // 1 January 2023 was a Sunday, and Sunday is day 0.
  new Date(Date.UTC(2023, 0, 1 + day)).toLocaleDateString('en', {
    weekday: 'long',
    timeZone: 'UTC',
  });

/**
 * What Health is set to, each a link to the place in Health where it is changed, so there's one form
 * for each and it lives with what it changes.
 */
export function HealthSettings() {
  const { state, log } = useHealth();
  if (state === 'loading') return <p className="you-note">Loading Health’s settings…</p>;
  if (state === 'offline' || state === 'visitor') {
    return (
      <p className="you-note">
        Health’s settings can’t be loaded. Connect once, and from then on they show here offline.
      </p>
    );
  }
  return <Rows log={log} />;
}

function Rows({ log }: { log: HealthLog }) {
  const today = localDate(new Date());
  const { settings } = log;
  const phase = currentPhase(log.phases, today);
  const { kcal, protein } = targets(log, today);
  const aim = [
    kcal === null ? null : `${number.format(kcal)} kcal`,
    protein === null ? null : `${protein} g protein`,
  ].filter(Boolean);

  return (
    <ul className="you-rows">
      <Row href="/health/goal" name="Goal">
        {phase ? GOAL_NAMES[phase.goal] : 'None yet'}
      </Row>
      <Row href="/health/goal" name="Daily targets">
        {aim.length > 0 ? aim.join(' · ') : 'Not worked out yet'}
      </Row>
      <Row href="/health/goal" name="Your body">
        {settings.body
          ? `${settings.body.heightCm} cm, born ${settings.body.birthYear}`
          : 'Not filled in'}
      </Row>
      <Row href="/health/goal" name="Fasting mode">
        {settings.fasting
          ? `${dayText(settings.fasting.start)} to ${dayText(settings.fasting.end)}`
          : 'Off'}
      </Row>
      <Row href="/health/check-in" name="Weekly check-in">
        {`${weekday(settings.checkInDay)}s`}
      </Row>
      <Row href="/health/train" name="Rest timer" where="Changed while you log a workout">
        {settings.restSeconds ? restText(settings.restSeconds) : 'Off'}
      </Row>
    </ul>
  );
}

function restText(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (minutes === 0) return `${rest} seconds`;
  return rest === 0 ? `${minutes} min` : `${minutes} min ${rest} s`;
}

function Row({
  href,
  name,
  where,
  children,
}: {
  href: string;
  name: string;
  where?: string;
  children: ReactNode;
}) {
  return (
    <li>
      <Link href={href}>
        <span>
          <span className="you-row-name">{name}</span>
          <span className="you-row-value">{children}</span>
          {where && <span className="you-row-where">{where}</span>}
        </span>
        <ChevronRight size={20} aria-hidden />
      </Link>
    </li>
  );
}
