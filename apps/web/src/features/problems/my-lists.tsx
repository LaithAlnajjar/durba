'use client';

import { type FormEvent, useState } from 'react';
import { ownLists } from '@/shared/problems/own-lists';
import { CANT_SAVE } from '@/shared/progress/messages';
import { saveNotes, useProgress } from '@/shared/progress/progress';

/** Puts a problem on lists of your own, or takes it off again. */
export function MyLists({ slug }: { slug: string }) {
  const { state, problems } = useProgress();
  const [name, setName] = useState('');
  const [failed, setFailed] = useState(false);
  if (state !== 'ready') return null;
  const on = problems.get(slug)?.lists ?? [];

  async function save(lists: string[]) {
    try {
      await saveNotes(slug, { lists });
      setFailed(false);
      return true;
    } catch {
      setFailed(true);
      return false;
    }
  }

  async function add(event: FormEvent) {
    event.preventDefault();
    const added = name.trim();
    if (added && (await save([...new Set([...on, added])]))) setName('');
  }

  return (
    <form onSubmit={add}>
      <fieldset className="result-choice">
        <legend>My lists</legend>
        {ownLists(problems).map((list) => (
          <button
            key={list}
            type="button"
            className="quiet-button"
            aria-pressed={on.includes(list)}
            onClick={() => save(on.includes(list) ? on.filter((l) => l !== list) : [...on, list])}
          >
            {list}
          </button>
        ))}
      </fieldset>
      <div className="new-list">
        <input
          value={name}
          maxLength={60}
          aria-label="Name of a new list"
          placeholder="New list, such as Google in March"
          onChange={(event) => setName(event.target.value)}
        />
        <button type="submit" className="quiet-button" disabled={!name.trim()}>
          Add
        </button>
      </div>
      {failed && (
        <p role="alert" className="mt-3 text-danger">
          {CANT_SAVE}
        </p>
      )}
    </form>
  );
}
