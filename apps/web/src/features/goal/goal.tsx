'use client';

import {
  type Goal as GoalName,
  goals,
  type HealthLog,
  type PhaseInput,
  phaseInputSchema,
} from '@lt/shared';
import { type FormEvent, useState } from 'react';
import { TrackArt } from '@/shared/health/art';
import { currentPhase, targets, weightNow } from '@/shared/health/energy-rules';
import { localDate } from '@/shared/health/fasting-rules';
import { change, signUpFirst, useHealth } from '@/shared/health/health';
import { Body } from './body';
import { Fasting } from './fasting';
import { dayText, GOAL_NAMES, kcalSource, newPhase, startPhase } from './goal-rules';
import { PastPhases } from './past-phases';
import { saveSettings } from './settings';

/** Your goal, the numbers it gives, the body behind the formula, fasting mode, and old phases. */
export function Goal() {
  const { state, log } = useHealth();
  const today = localDate(new Date());

  return (
    <main id="main" aria-busy={state === 'loading'} className="health-page health-grid">
      <header className="health-top !pb-0">
        <h1>Goal</h1>
      </header>
      {state === 'offline' && (
        <p>Your goal can’t be loaded. Connect once, and from then on this works offline.</p>
      )}
      {(state === 'ready' || state === 'visitor') && (
        <>
          <div className="health-col">
            <Current log={log} today={today} />
            <Targets log={log} today={today} />
            <OwnNumbers log={log} />
          </div>
          <div className="health-col">
            <Body log={log} today={today} />
            <Fasting log={log} today={today} />
            <PastPhases log={log} today={today} />
          </div>
        </>
      )}
    </main>
  );
}

/** The phase you're in, and a way to start another or change this one (G1, G2). */
function Current({ log, today }: { log: HealthLog; today: string }) {
  const phase = currentPhase(log.phases, today);
  const [editing, setEditing] = useState<'new' | 'this'>();
  const kg = weightNow(log);

  if (editing) {
    return (
      <PhaseForm
        start={editing === 'this' && phase ? phase : newPhase(phase?.goal ?? 'lose', today)}
        kg={kg}
        onSave={(value) => {
          const saves =
            editing === 'this' && phase
              ? [{ id: phase.id, value }]
              : startPhase(log.phases, value, () => crypto.randomUUID());
          change(...saves.map((s) => ({ kind: 'phase' as const, ...s })));
          setEditing(undefined);
        }}
        onCancel={() => setEditing(undefined)}
        changing={editing === 'this'}
      />
    );
  }

  return (
    <section className="health-card">
      {phase ? (
        <>
          <h2>{GOAL_NAMES[phase.goal]}</h2>
          <p className="health-note">
            Since {dayText(phase.start)}
            {phase.end && `, until ${dayText(phase.end)}`}
            {phase.targetKg && `, aiming for ${phase.targetKg} kg`}
          </p>
          <p className="mt-2">
            {rateText(phase.ratePerWeek, kg)}, and {phase.proteinPerKg} g of protein per kg.
          </p>
        </>
      ) : (
        <>
          <TrackArt className="mx-auto mb-3 block w-full max-w-[14rem]" />
          <h2>No goal yet</h2>
          <p className="mt-1">
            Pick one, and it sets how fast your weight should move and how much protein to eat.
          </p>
        </>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="health-chip"
          onClick={() => signUpFirst('set your own goal') || setEditing('new')}
        >
          {phase ? 'New goal' : 'Pick a goal'}
        </button>
        {phase && (
          <button
            type="button"
            className="health-chip"
            onClick={() => signUpFirst('set your own goal') || setEditing('this')}
          >
            Change this one
          </button>
        )}
      </div>
    </section>
  );
}

function rateText(ratePerWeek: number, kg: number | undefined) {
  if (ratePerWeek === 0) return 'Weight stays the same';
  const by = kg === undefined ? '' : ` (${Math.abs((ratePerWeek / 100) * kg).toFixed(2)} kg)`;
  return `${ratePerWeek < 0 ? 'Down' : 'Up'} ${Math.abs(ratePerWeek)}% a week${by}`;
}

/** Picks a goal and its numbers. Picking a goal fills in its starting numbers. */
function PhaseForm({
  start,
  kg,
  changing,
  onSave,
  onCancel,
}: {
  start: PhaseInput;
  kg: number | undefined;
  changing: boolean;
  onSave: (phase: PhaseInput) => void;
  onCancel: () => void;
}) {
  const [phase, setPhase] = useState(start);
  const [rate, setRate] = useState(String(start.ratePerWeek));
  const [protein, setProtein] = useState(String(start.proteinPerKg));
  const [target, setTarget] = useState(start.targetKg === null ? '' : String(start.targetKg));
  const [wrong, setWrong] = useState(false);

  function pick(goal: GoalName) {
    const fresh = newPhase(goal, phase.start);
    setPhase({ ...phase, goal });
    setRate(String(fresh.ratePerWeek));
    setProtein(String(fresh.proteinPerKg));
  }

  function save(event: FormEvent) {
    event.preventDefault();
    const number = (text: string) => Number(text.replace(',', '.'));
    const checked = phaseInputSchema.safeParse({
      ...phase,
      ratePerWeek: number(rate),
      proteinPerKg: number(protein),
      targetKg: target.trim() === '' ? null : number(target),
    });
    if (!checked.success) return setWrong(true);
    onSave(checked.data);
  }

  return (
    <form onSubmit={save} className="health-card flex flex-col gap-4">
      <h2>{changing ? 'Change this goal' : 'New goal'}</h2>
      {!changing && (
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">Goal</legend>
          {goals.map((goal) => (
            <button
              key={goal}
              type="button"
              aria-pressed={phase.goal === goal}
              className="health-plain !w-auto aria-pressed:!bg-[var(--ink)] aria-pressed:!text-[var(--page)]"
              onClick={() => pick(goal)}
            >
              {GOAL_NAMES[goal]}
            </button>
          ))}
        </fieldset>
      )}
      <div className="grid grid-cols-2 gap-3">
        <label>
          <span className="health-label">% a week</span>
          <input inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
        </label>
        <label>
          <span className="health-label">Protein g/kg</span>
          <input inputMode="decimal" value={protein} onChange={(e) => setProtein(e.target.value)} />
        </label>
        <label>
          <span className="health-label">Until (if you know)</span>
          <input
            type="date"
            value={phase.end ?? ''}
            min={phase.start}
            onChange={(e) => setPhase({ ...phase, end: e.target.value || null })}
          />
        </label>
        <label>
          <span className="health-label">Target kg</span>
          <input
            inputMode="decimal"
            placeholder="None"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
          />
        </label>
      </div>
      <p className="health-note">
        {kg !== undefined && rate.trim() !== '' && `${rateText(Number(rate), kg)}. `}
        {changing ? '' : 'Starts today.'}
      </p>
      {wrong && (
        <p role="alert" className="health-note">
          A rate between −1 and 1% a week, protein between 0.5 and 4 g per kg, and a target between
          20 and 400 kg.
        </p>
      )}
      <div className="flex gap-3">
        <button type="submit" className="health-main !bg-[var(--ink)] !text-[var(--page)]">
          {changing ? 'Save' : 'Start'}
        </button>
        <button type="button" className="health-plain !min-h-14 !w-auto" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/** Today's calories and protein, and where the calorie number comes from. */
function Targets({ log, today }: { log: HealthLog; today: string }) {
  const { kcal, protein } = targets(log, today);
  return (
    <section>
      <div className="grid grid-cols-2 gap-3">
        <p className="health-card">
          <span className="health-note block">Calories</span>
          <span className="text-2xl font-bold tabular-nums text-[var(--kcal-text)]">
            {kcal ?? '–'}
          </span>
        </p>
        <p className="health-card">
          <span className="health-note block">Protein</span>
          <span className="text-2xl font-bold tabular-nums text-[var(--protein-text)]">
            {protein === null ? '–' : `${protein} g`}
          </span>
        </p>
      </div>
      <p className="health-note mt-2">{kcalSource(log, today)}</p>
    </section>
  );
}

/** Your own calorie and protein targets. They win over the formula until cleared (C3). */
function OwnNumbers({ log }: { log: HealthLog }) {
  const { settings } = log;
  const [kcal, setKcal] = useState(settings.kcal === null ? '' : String(settings.kcal));
  const [protein, setProtein] = useState(settings.protein === null ? '' : String(settings.protein));
  const [said, setSaid] = useState<string>();
  const read = (text: string) => (text.trim() === '' ? null : Math.round(Number(text)));
  const kcalOk = read(kcal) === null || ((read(kcal) ?? 0) >= 800 && (read(kcal) ?? 0) <= 8000);
  const proteinOk =
    read(protein) === null || ((read(protein) ?? 0) >= 20 && (read(protein) ?? 0) <= 500);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!kcalOk || !proteinOk) return;
    saveSettings(log, { kcal: read(kcal), protein: read(protein) });
    setSaid('Saved.');
  }
  function clear() {
    saveSettings(log, { kcal: null, protein: null });
    setKcal('');
    setProtein('');
    setSaid('Back to the formula.');
  }

  return (
    <form onSubmit={save} className="health-card flex flex-col gap-3">
      <h2>Your own numbers</h2>
      <p className="health-note -mt-2">
        Leave them empty to use the formula. A number of yours always wins.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <label>
          <span className="health-label">Calories</span>
          <input
            inputMode="numeric"
            placeholder="Formula"
            value={kcal}
            onChange={(e) => {
              setKcal(e.target.value);
              setSaid(undefined);
            }}
          />
        </label>
        <label>
          <span className="health-label">Protein, g</span>
          <input
            inputMode="numeric"
            placeholder="Formula"
            value={protein}
            onChange={(e) => {
              setProtein(e.target.value);
              setSaid(undefined);
            }}
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-x-4">
        <button type="submit" className="health-plain !w-auto" disabled={!kcalOk || !proteinOk}>
          Save
        </button>
        {(settings.kcal !== null || settings.protein !== null) && (
          <button type="button" className="health-text text-muted" onClick={clear}>
            Use the formula
          </button>
        )}
      </div>
      <p role="status" className="health-note empty:hidden">
        {said}
        {!kcalOk && 'Calories between 800 and 8000. '}
        {!proteinOk && 'Protein between 20 and 500 g.'}
      </p>
    </form>
  );
}
