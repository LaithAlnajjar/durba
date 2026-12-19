'use client';

import type { Exercise } from '@lt/shared';
import { useState } from 'react';
import { BarArt } from '@/shared/health/art';
import {
  findExercise,
  newExercise,
  starterExercises,
  unknownExercise,
} from '@/shared/health/exercises';
import { change } from '@/shared/health/health';
import { useTop } from './use-top';

/** Finds one of your exercises, adds a common one, or makes a new one. */
export function PickExercise({
  exercises,
  taken,
  onPick,
  onClose,
}: {
  exercises: Exercise[];
  /** The ids of those already in the workout. */
  taken: string[];
  onPick: (exercise: Exercise) => void;
  onClose: () => void;
}) {
  useTop();
  const [text, setText] = useState('');
  const wanted = text.trim().toLowerCase();
  const matches = (e: { name: string; otherNames: string[] }) =>
    [e.name, ...e.otherNames].some((n) => n.toLowerCase().includes(wanted));
  const yours = exercises.filter((e) => !e.hidden && !taken.includes(e.id) && matches(e));
  const common = starterExercises.filter(
    (s) => matches(s) && !exercises.some((e) => findExercise(e.name, [s])),
  );
  const isNew = wanted !== '' && !findExercise(text, [...exercises, ...starterExercises]);

  function add(starter: Parameters<typeof newExercise>[0]) {
    // The unit most of yours have.
    const inLb = exercises.filter((e) => e.unit === 'lb').length;
    const value = newExercise(starter, inLb * 2 > exercises.length ? 'lb' : 'kg');
    const id = crypto.randomUUID();
    change({ kind: 'exercise', id, value });
    onPick({ id, ...value });
  }

  return (
    <main id="main" className="health-split">
      <div>
        <header className="health-top">
          <h1>Add an exercise</h1>
          <button type="button" className="health-text" onClick={onClose}>
            Cancel
          </button>
        </header>
        <input
          type="search"
          aria-label="Find an exercise"
          placeholder="Find an exercise"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        {isNew && (
          <button
            type="button"
            className="train-choice mt-2"
            onClick={() => add(unknownExercise(text.trim()))}
          >
            <span>
              <b>Add “{text.trim()}”</b>
              <span className="health-note">A new one. Choose its muscles with the pencil.</span>
            </span>
          </button>
        )}
        <Choices title="Yours" items={yours} onPick={onPick} />
        <Choices title="Common" items={common} onPick={add} />
      </div>
      <aside className="health-aside">
        <BarArt />
        <h2>Add an exercise</h2>
        <p>
          Yours come first. A common one is copied to your list when you pick it, with its muscles
          and the usual step in weight.
        </p>
      </aside>
    </main>
  );
}

function Choices<T extends { name: string }>({
  title,
  items,
  onPick,
}: {
  title: string;
  items: T[];
  onPick: (item: T) => void;
}) {
  if (items.length === 0) return null;
  return (
    <section className="mt-5">
      <h2 className="mb-2">{title}</h2>
      {items.map((item) => (
        <button key={item.name} type="button" className="train-choice" onClick={() => onPick(item)}>
          <span>{item.name}</span>
        </button>
      ))}
    </section>
  );
}
