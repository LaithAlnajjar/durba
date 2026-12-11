'use client';

import type { MarginNote } from '@lt/shared';
import { type FormEvent, useEffect, useState } from 'react';
import { CANT_SAVE } from '@/shared/progress/messages';
import {
  addMarginNote,
  changeMarginNote,
  removeMarginNote,
  useProgress,
} from '@/shared/progress/progress';
import { START } from '@/shared/sections';
import { PageText } from './page-text';
import { findQuote, type Quote, quoteAt } from './quotes';

/** Longer than a tap, so that tapping a button can't take the selection away first. */
const SETTLED_MS = 300;

type Selected = Quote & { section: string };

/** Lets you highlight words in a guide and write notes, and lists them below it. */
export function MarginNotes({ topic, chapter }: { topic: string; chapter: string }) {
  const { state, marginNotes } = useProgress();
  const [writing, setWriting] = useState(false);
  const notes = marginNotes.filter((n) => n.topic === topic && n.chapter === chapter);
  useHighlights(notes);
  if (state !== 'ready') return null;

  return (
    <>
      <SelectionBar
        onSave={(selected, note) => addMarginNote({ topic, chapter, ...selected, note })}
      />
      <section className="no-print mt-16">
        <h2 className="text-3xl">Your notes</h2>
        {notes.length === 0 && (
          <p className="mt-3 text-lg text-muted">
            Select some words in this guide to highlight them.
          </p>
        )}
        <NoteList notes={notes} />
        <div className="mt-5">
          {writing ? (
            <NoteForm
              label="A note about this guide"
              onSave={(note) =>
                addMarginNote({ topic, chapter, section: START, quote: '', before: '', note })
              }
              onClose={() => setWriting(false)}
            />
          ) : (
            <button type="button" className="quiet-button" onClick={() => setWriting(true)}>
              Write a note
            </button>
          )}
        </div>
      </section>
    </>
  );
}

export function NoteList({ notes }: { notes: MarginNote[] }) {
  return (
    <ul className="mt-3 divide-y divide-line">
      {notes.map((note) => (
        <Note key={note.id} note={note} />
      ))}
    </ul>
  );
}

function Note({ note }: { note: MarginNote }) {
  const [writing, setWriting] = useState(false);
  const [failed, setFailed] = useState(false);
  const { id, topic, chapter, section, quote } = note;
  return (
    <li className="py-5 text-lg">
      {quote && (
        <a href={`/learn/${topic}/${chapter}#${section}`} className="my-quote">
          {quote}
        </a>
      )}
      {writing ? (
        <NoteForm
          label="Your note"
          start={note.note}
          onSave={(text) => changeMarginNote(id, text)}
          onClose={() => setWriting(false)}
        />
      ) : (
        <>
          {note.note && <p className="mt-2 whitespace-pre-wrap">{note.note}</p>}
          <p className="mt-1 flex gap-5">
            <button type="button" className="text-button" onClick={() => setWriting(true)}>
              {note.note ? 'Change' : 'Add a note'}
            </button>
            <button
              type="button"
              className="text-button"
              onClick={() => removeMarginNote(id).catch(() => setFailed(true))}
            >
              Remove
            </button>
          </p>
        </>
      )}
      {failed && <CantSave />}
    </li>
  );
}

function NoteForm({
  label,
  start = '',
  onSave,
  onClose,
}: {
  label: string;
  start?: string;
  onSave: (note: string) => Promise<void>;
  onClose: () => void;
}) {
  const [text, setText] = useState(start);
  const [failed, setFailed] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (text.trim() === start) return onClose();
    onSave(text.trim()).then(onClose, () => setFailed(true));
  }

  return (
    <form onSubmit={submit}>
      <label className="note-box">
        {label}
        <textarea
          // biome-ignore lint/a11y/noAutofocus: it opens because you asked to write
          autoFocus
          value={text}
          rows={3}
          maxLength={20_000}
          onChange={(event) => setText(event.target.value)}
        />
      </label>
      <p className="mt-3 flex gap-3">
        <button type="submit" className="main-button">
          Save
        </button>
        <button type="button" className="quiet-button" onClick={onClose}>
          Cancel
        </button>
      </p>
      {failed && <CantSave />}
    </form>
  );
}

const CantSave = () => (
  <p role="alert" className="mt-3 text-danger">
    {CANT_SAVE}
  </p>
);

/** Shows up while words of the guide are selected. */
function SelectionBar({ onSave }: { onSave: (selected: Selected, note: string) => Promise<void> }) {
  const [selected, setSelected] = useState<Selected>();
  const [writing, setWriting] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (writing) return;
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setSelected(readSelection()), SETTLED_MS);
    };
    document.addEventListener('selectionchange', update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('selectionchange', update);
    };
  }, [writing]);

  if (!selected) return null;

  async function save(note: string) {
    if (selected) await onSave(selected, note);
    close();
  }

  function close() {
    document.getSelection()?.removeAllRanges();
    setSelected(undefined);
    setWriting(false);
    setFailed(false);
  }

  return (
    <section className="selection-bar no-print" aria-label="Selected words">
      {writing ? (
        <>
          <p className="my-quote line-clamp-2">{selected.quote}</p>
          <NoteForm label="Your note" onSave={save} onClose={close} />
        </>
      ) : (
        <div className="flex gap-3">
          <button
            type="button"
            className="main-button"
            onClick={() => save('').catch(() => setFailed(true))}
          >
            Highlight
          </button>
          <button type="button" className="quiet-button" onClick={() => setWriting(true)}>
            Add a note
          </button>
        </div>
      )}
      {failed && <CantSave />}
    </section>
  );
}

function readSelection(): Selected | undefined {
  const selection = document.getSelection();
  const guide = document.getElementById(START);
  if (!guide || !selection || selection.isCollapsed) return undefined;
  const range = selection.getRangeAt(0);
  if (!guide.contains(range.commonAncestorContainer)) return undefined;
  const page = new PageText(guide);
  const positions = page.positions(range);
  const quote = positions && quoteAt(page.text, ...positions);
  if (!quote) return undefined;
  const above = [...guide.querySelectorAll('h2[id], h3[id]')].findLast(
    (heading) => range.comparePoint(heading, 0) < 0,
  );
  return { ...quote, section: above?.id ?? START };
}

/** Colours the saved quotes without touching the page. Older browsers only show them in the list. */
function useHighlights(notes: MarginNote[]): void {
  useEffect(() => {
    const guide = document.getElementById(START);
    if (!guide || !('highlights' in CSS)) return;
    const page = new PageText(guide);
    const ranges = notes.flatMap((note) => {
      const at = note.quote ? findQuote(page.text, note) : -1;
      return at === -1 ? [] : [page.range(at, at + note.quote.length)];
    });
    CSS.highlights.set('mine', new Highlight(...ranges));
    return () => void CSS.highlights.delete('mine');
  }, [notes]);
}
