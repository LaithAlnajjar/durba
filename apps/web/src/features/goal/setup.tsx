'use client';

import { type Goal, goals, type HealthLog, healthSettingsSchema, sexes } from '@lt/shared';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { saveSetup, settingUp, useAccount } from '@/shared/account';
import { Figure } from '@/shared/health/body';
import { targets } from '@/shared/health/energy-rules';
import { localDate } from '@/shared/health/fasting-rules';
import { change, useHealth } from '@/shared/health/health';
import { SignInTo } from '@/shared/sign-in-link';
import { ACTIVITY_LEVELS, GOAL_NAMES, newPhase, startPhase } from './goal-rules';
import { saveSettings } from './settings';

const STEPS = ['goal', 'body', 'weight', 'training'] as const;
type Step = (typeof STEPS)[number];

const GOAL_WORDS: Record<Goal, string> = {
  lose: 'Eat a little under what you burn, and keep the muscle.',
  build: 'Eat a little over what you burn, and train to grow.',
  both: 'Eat about what you burn, with plenty of protein.',
  maintain: 'Keep your weight where it is.',
  race: 'Eat for the training, and keep your weight steady.',
};

const NUMBER = new Intl.NumberFormat('en-GB');

/**
 * Health's setup, the first time you open Health: a goal, the body for the starting formula, today's
 * weight (which gives the first targets), and how to start training. Every step can be skipped, and
 * finishing or skipping marks Health as set up.
 */
export function HealthSetup() {
  const { state, log } = useHealth();
  const { me } = useAccount();
  const router = useRouter();
  const [step, setStep] = useState<Step>('goal');
  const [failed, setFailed] = useState(false);
  const today = localDate(new Date());
  const next = () => setStep(STEPS[STEPS.indexOf(step) + 1] ?? 'training');

  async function done(href = '/health') {
    if (me && !(await saveSetup(settingUp(me.setup, 'health')))) return setFailed(true);
    router.replace(href);
  }

  if (state === 'visitor') {
    return (
      <main id="main" className="setup">
        <SignInTo>set up Health</SignInTo>
      </main>
    );
  }

  const number = STEPS.indexOf(step) + 1;
  return (
    <main id="main" className="setup" aria-busy={state === 'loading'}>
      <div className="setup-steps">
        <p>
          Setting up Health, step {number} of {STEPS.length}
          {state === 'ready' && (
            <button type="button" className="health-text" onClick={() => done()}>
              Skip setup
            </button>
          )}
        </p>
        <ol aria-hidden>
          {STEPS.map((each, i) => (
            <li key={each} data-done={i < number || undefined} />
          ))}
        </ol>
      </div>
      {state === 'ready' && (
        <>
          <Art step={step} />
          {step === 'goal' && (
            <GoalStep
              onPick={(goal) => {
                const saves = startPhase(log.phases, newPhase(goal, today), () =>
                  crypto.randomUUID(),
                );
                change(...saves.map((s) => ({ kind: 'phase' as const, ...s })));
                next();
              }}
            />
          )}
          {step === 'body' && <BodyStep log={log} onDone={next} />}
          {step === 'weight' && <WeightStep log={log} today={today} onDone={next} />}
          {step === 'training' && <TrainingStep onPick={done} />}
          {(step === 'goal' || step === 'body') && <Skip onClick={next} />}
        </>
      )}
      {failed && (
        <p role="alert" className="health-note">
          That couldn’t be saved. Check the connection and try again.
        </p>
      )}
    </main>
  );
}

function GoalStep({ onPick }: { onPick: (goal: Goal) => void }) {
  return (
    <>
      <h1>What’s your goal?</h1>
      <p className="setup-lead">
        It sets how fast your weight should move and how much protein to eat. Change it any time.
      </p>
      <div className="setup-choices">
        {goals.map((goal) => (
          <button key={goal} type="button" onClick={() => onPick(goal)}>
            <span>
              <b>{GOAL_NAMES[goal]}</b>
              {GOAL_WORDS[goal]}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

type BodyValue = NonNullable<HealthLog['settings']['body']>;

function BodyStep({ log, onDone }: { log: HealthLog; onDone: () => void }) {
  const body = log.settings.body;
  const [sex, setSex] = useState<BodyValue['sex']>(body?.sex ?? 'male');
  const [year, setYear] = useState(body ? String(body.birthYear) : '');
  const [height, setHeight] = useState(body ? String(body.heightCm) : '');
  const [activity, setActivity] = useState(body?.activity ?? 1.375);
  const [wrong, setWrong] = useState(false);

  function save(event: FormEvent) {
    event.preventDefault();
    const checked = healthSettingsSchema.shape.body.safeParse({
      sex,
      birthYear: Number(year),
      heightCm: Number(height.replace(',', '.')),
      activity,
    });
    if (!checked.success || !checked.data) return setWrong(true);
    saveSettings(log, { body: checked.data });
    onDone();
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-5">
      <div>
        <h1>About you</h1>
        <p className="setup-lead">
          Your starting calorie target comes from these. After a few weeks, your own weigh-ins take
          over.
        </p>
      </div>
      <fieldset className="setup-choices" data-row>
        <legend className="health-label">Sex</legend>
        {sexes.map((s) => (
          <button key={s} type="button" aria-pressed={sex === s} onClick={() => setSex(s)}>
            <b>{s === 'male' ? 'Male' : 'Female'}</b>
          </button>
        ))}
      </fieldset>
      <div className="grid grid-cols-2 gap-3">
        <label>
          <span className="health-label">Year born</span>
          <input
            inputMode="numeric"
            placeholder="1995"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />
        </label>
        <label>
          <span className="health-label">Height, cm</span>
          <input
            inputMode="decimal"
            placeholder="175"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
          />
        </label>
      </div>
      <fieldset className="setup-choices">
        <legend className="health-label">How active you are</legend>
        {ACTIVITY_LEVELS.map((level) => (
          <button
            key={level.activity}
            type="button"
            aria-pressed={activity === level.activity}
            onClick={() => setActivity(level.activity)}
          >
            <span>{level.words}</span>
          </button>
        ))}
      </fieldset>
      {wrong && (
        <p role="alert" className="health-note">
          A year like 1995, and your height in cm, between 100 and 250.
        </p>
      )}
      <button type="submit" className="health-main setup-next">
        Continue
      </button>
    </form>
  );
}

function WeightStep({ log, today, onDone }: { log: HealthLog; today: string; onDone: () => void }) {
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(false);
  const kg = Number(text.replace(',', '.'));
  const valid = text.trim() !== '' && kg >= 20 && kg <= 400;
  const { kcal, protein } = targets(log, today);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    change({ kind: 'weigh-in', date: today, kg: Math.round(kg * 100) / 100 });
    setSaved(true);
  }

  if (saved) {
    return (
      <div className="flex flex-col gap-5">
        <h1>Your starting targets</h1>
        {kcal !== null && protein !== null ? (
          <div className="setup-targets">
            <p>
              <b className="figure text-[var(--kcal-text)]">{NUMBER.format(kcal)}</b> kcal a day
            </p>
            <p>
              <b className="figure text-[var(--protein-text)]">{NUMBER.format(protein)} g</b>{' '}
              protein a day
            </p>
          </div>
        ) : (
          <p className="setup-lead">
            {protein !== null && (
              <>
                <b className="figure text-[var(--protein-text)]">{NUMBER.format(protein)} g</b>{' '}
                protein a day.{' '}
              </>
            )}
            A calorie target needs your body numbers: add them on Goal when you’re ready.
          </p>
        )}
        <p className="setup-lead">
          Weigh yourself most mornings. Each week a check-in compares what you ate with what your
          weight did, and adjusts the target, a little at a time.
        </p>
        <button type="button" className="health-main setup-next" onClick={onDone}>
          Continue
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-5">
      <div>
        <h1>Your weight today</h1>
        <p className="setup-lead">
          In the morning, after the toilet and before eating, is best. Any time is fine today.
        </p>
      </div>
      <label>
        <span className="health-label">Weight, kg</span>
        <input
          inputMode="decimal"
          placeholder="80.0"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="figure !text-[1.75rem]"
        />
      </label>
      <button type="submit" className="health-main setup-next" disabled={!valid}>
        Continue
      </button>
      <Skip onClick={onDone} />
    </form>
  );
}

function Skip({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="health-text setup-back" onClick={onClick}>
      Skip for now
    </button>
  );
}

function TrainingStep({ onPick }: { onPick: (href: string) => void }) {
  return (
    <>
      <h1>Ready to train?</h1>
      <p className="setup-lead">
        Start an empty workout and add exercises as you go. Next time, last time’s numbers are there
        to beat.
      </p>
      <div className="setup-choices">
        <button type="button" onClick={() => onPick('/health/train?start=empty')}>
          <span>
            <b>Start a workout now</b>
            An empty one, ready for your first exercise.
          </span>
        </button>
        <button type="button" onClick={() => onPick('/health')}>
          <span>
            <b>Later</b>
            Go to Health’s home. Train is always one tap away.
          </span>
        </button>
      </div>
    </>
  );
}

/** A drawing for each step, in Health's colours: the track Today shows, you, the scale, the bar. */
function Art({ step }: { step: Step }) {
  return (
    <div className="setup-art">
      {step === 'goal' && (
        <svg viewBox="0 0 240 96" aria-hidden="true">
          <rect x="24" y="12" width="192" height="72" rx="36" className="setup-lane" />
          <rect x="44" y="28" width="152" height="40" rx="20" className="setup-lane" />
          <path d="M120 84H60a36 36 0 0 1 0-72h60" className="setup-lane" data-kcal />
          <path d="M120 68H64a20 20 0 0 1 0-40h56" className="setup-lane" data-protein />
          <path d="M120 4v88" className="setup-finish" />
        </svg>
      )}
      {step === 'body' && (
        <div className="flex h-full gap-6">
          <Figure
            side="front"
            fill={(m) => (m === 'chest' ? 'var(--muscle-on)' : 'var(--muscle)')}
          />
          <Figure side="back" fill={(m) => (m === 'back' ? 'var(--muscle-on)' : 'var(--muscle)')} />
        </div>
      )}
      {step === 'weight' && (
        <svg viewBox="0 0 240 96" aria-hidden="true">
          <rect x="78" y="10" width="84" height="80" rx="16" className="setup-scale" />
          <rect x="96" y="22" width="48" height="22" rx="5" className="setup-dial" />
          <text x="120" y="39" textAnchor="middle" className="setup-digits">
            80.0
          </text>
          <ellipse cx="102" cy="68" rx="11" ry="14" className="setup-foot" />
          <ellipse cx="138" cy="68" rx="11" ry="14" className="setup-foot" />
        </svg>
      )}
      {step === 'training' && (
        <svg viewBox="0 0 240 96" aria-hidden="true">
          <path d="M20 48h200" className="setup-bar" />
          {[44, 58, 182, 168].map((x, i) => (
            <rect
              key={x}
              x={x - 6}
              y={i % 2 ? 24 : 12}
              width="12"
              height={i % 2 ? 48 : 72}
              rx="3"
              className="setup-plate"
            />
          ))}
          <rect x="66" y="40" width="6" height="16" rx="1" className="setup-collar" />
          <rect x="154" y="40" width="6" height="16" rx="1" className="setup-collar" />
        </svg>
      )}
    </div>
  );
}
