'use client';

import type { Estimate, EstimateRequest, FoodEntryInput } from '@lt/shared';
import { Camera, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { shrink } from './photo';

/** A part of the meal being changed: grams stay as typed until saved. */
interface Part {
  key: string;
  name: string;
  grams: string;
}

/** The estimate as you change it. Numbers stay as typed until saved. */
interface Draft {
  name: string;
  parts: Part[];
  low: number;
  high: number;
  kcal: string;
  protein: string;
  carbs: string;
  fat: string;
  fibre: number | null;
  question: string | null;
}

const draftOf = (e: Estimate): Draft => ({
  name: e.name,
  parts: e.parts.map((p) => ({
    key: crypto.randomUUID(),
    name: p.name,
    grams: p.grams === null ? '' : String(p.grams),
  })),
  low: e.low,
  high: e.high,
  kcal: String(e.likely.kcal),
  protein: String(e.likely.protein),
  carbs: String(e.likely.carbs),
  fat: String(e.likely.fat),
  fibre: e.likely.fibre,
  question: e.question,
});

/** A number typed in, or undefined when it isn't one. */
function numberOf(text: string, max: number): number | undefined {
  const n = Number(text.replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(n) && n >= 0 && n <= max ? n : undefined;
}

const plateText = (parts: Part[]) =>
  parts
    .filter((p) => p.name.trim())
    .map((p) =>
      numberOf(p.grams, 10_000) ? `${p.name.trim()}, about ${p.grams} g` : p.name.trim(),
    )
    .join('; ');

type Saved = Omit<FoodEntryInput, 'date' | 'meal' | 'loggedAt'>;

/** A photo, a few words, or both, then what Claude made of them, to change before saving (F6). */
export function Describe({
  description: described,
  onOffline,
  onNotSetUp,
  onSave,
}: {
  description: string;
  onOffline: () => void;
  onNotSetUp: () => void;
  onSave: (entry: Saved) => void;
}) {
  // The photo lives only here, and is gone when you leave the page (F10).
  const [photo, setPhoto] = useState<string | null>(null);
  const [description, setDescription] = useState(described);
  const [draft, setDraft] = useState<Draft>();
  const [partsChanged, setPartsChanged] = useState(false);
  const [answer, setAnswer] = useState('');
  const [asked, setAsked] = useState<{ question: string; answer: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();

  async function pick(file: File | undefined) {
    if (!file) return;
    setProblem(undefined);
    try {
      setPhoto(await shrink(file));
    } catch {
      setProblem('That photo can’t be opened. Try another, or describe the meal.');
    }
  }

  async function estimate(body: EstimateRequest) {
    setBusy(true);
    setProblem(undefined);
    try {
      const response = await fetch('/api/health/estimates', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(90_000),
      });
      if (response.status === 503) return onNotSetUp();
      if (!response.ok) {
        setProblem('That didn’t work. Try again, or save it by size.');
        return;
      }
      setDraft(draftOf((await response.json()) as Estimate));
      setPartsChanged(false);
      setAnswer('');
    } catch {
      onOffline();
    } finally {
      setBusy(false);
    }
  }

  function start(event: FormEvent) {
    event.preventDefault();
    setAsked(null);
    void estimate({ photo, description, answer: null });
  }

  function reply(event: FormEvent) {
    event.preventDefault();
    if (!draft?.question || !answer.trim()) return;
    const given = { question: draft.question, answer: answer.trim() };
    setAsked(given);
    void estimate({ photo, description, answer: given });
  }

  /** Asks again with the parts as you changed them. */
  function again() {
    if (!draft) return;
    const plate = plateText(draft.parts);
    void estimate({
      photo,
      description: `${description.trim()}\nWhat was on the plate: ${plate}.`.trim(),
      answer: asked,
    });
  }

  if (!draft) {
    const ready = photo !== null || description.trim() !== '';
    return (
      <form onSubmit={start} className="flex flex-col gap-3">
        {photo ? (
          <div className="relative">
            {/* biome-ignore lint/performance/noImgElement: a photo only on this phone, never sent to the image server */}
            <img
              src={`data:image/jpeg;base64,${photo}`}
              alt="Your meal"
              className="max-h-72 w-full rounded-[1.375rem] object-cover"
            />
            <button
              type="button"
              aria-label="Remove the photo"
              className="absolute top-2 right-2 grid size-11 place-items-center rounded-full bg-[var(--page)]/80"
              onClick={() => setPhoto(null)}
            >
              <X size={18} aria-hidden />
            </button>
          </div>
        ) : (
          <label className="health-plain cursor-pointer gap-2">
            <Camera size={20} aria-hidden />
            Take or pick a photo
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => void pick(e.target.files?.[0])}
            />
          </label>
        )}
        <label>
          <span className="health-label">What was it?</span>
          <textarea
            rows={3}
            value={description}
            placeholder="Maqluba at my aunt’s, one plate with yoghurt"
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <button
          type="submit"
          className="health-main !bg-[var(--ink)] !text-[var(--page)]"
          disabled={!ready || busy}
        >
          {busy ? 'Looking…' : 'Estimate'}
        </button>
        <p role="status" className="health-note empty:hidden">
          {problem}
        </p>
      </form>
    );
  }

  const set = (next: Partial<Draft>) => setDraft({ ...draft, ...next });
  const setPart = (key: string, next: Partial<Part>) => {
    set({ parts: draft.parts.map((p) => (p.key === key ? { ...p, ...next } : p)) });
    setPartsChanged(true);
  };
  const kcal = numberOf(draft.kcal, 20_000);
  const protein = numberOf(draft.protein, 2000);
  const carbs = numberOf(draft.carbs, 2000);
  const fat = numberOf(draft.fat, 2000);
  const valid =
    draft.name.trim() !== '' &&
    kcal !== undefined &&
    protein !== undefined &&
    carbs !== undefined &&
    fat !== undefined;

  function save() {
    if (!draft || !valid) return;
    const said = [description.trim(), asked && `${asked.question} ${asked.answer}`];
    onSave({
      name: draft.name.trim().slice(0, 80),
      foodId: null,
      grams: null,
      nutrients: { kcal: Math.round(kcal), protein, carbs, fat, fibre: draft.fibre },
      estimate: {
        // Changing the likely number past the range moves the range with it.
        low: Math.min(draft.low, Math.round(kcal)),
        high: Math.max(draft.high, Math.round(kcal)),
        parts: draft.parts
          .filter((p) => p.name.trim())
          .map((p) => ({
            name: p.name.trim().slice(0, 80),
            grams: numberOf(p.grams, 10_000) || null,
          })),
        description: said.filter(Boolean).join('\n').slice(0, 2000),
      },
      size: null,
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {draft.parts.length === 0 && draft.high === 0 && (
        <p className="health-note">
          No food could be seen. Try another photo, say what it was, or save it by size.
        </p>
      )}
      <section className="health-card flex flex-col gap-3">
        <label>
          <span className="sr-only">Name</span>
          <input
            className="!text-lg font-semibold"
            value={draft.name}
            onChange={(e) => set({ name: e.target.value })}
          />
        </label>
        <p className="tabular-nums">
          <span className="text-[2.25rem] font-bold leading-none text-[var(--kcal-text)]">
            {kcal ?? '–'}
          </span>{' '}
          <span className="font-semibold text-[var(--kcal-text)]">kcal likely</span>
          <span className="health-note block">
            Somewhere between {draft.low} and {draft.high} kcal
          </span>
        </p>
        <div className="grid grid-cols-4 gap-2">
          <Amount label="kcal" tone="kcal" value={draft.kcal} onChange={(v) => set({ kcal: v })} />
          <Amount
            label="Protein g"
            tone="protein"
            value={draft.protein}
            onChange={(v) => set({ protein: v })}
          />
          <Amount label="Carbs g" value={draft.carbs} onChange={(v) => set({ carbs: v })} />
          <Amount label="Fat g" value={draft.fat} onChange={(v) => set({ fat: v })} />
        </div>
      </section>

      {draft.question && (
        <form onSubmit={reply} className="health-card flex flex-col gap-2">
          <label>
            <span className="health-label">{draft.question}</span>
            <input value={answer} onChange={(e) => setAnswer(e.target.value)} />
          </label>
          <button type="submit" className="health-plain" disabled={!answer.trim() || busy}>
            {busy ? 'Looking…' : 'Answer and estimate again'}
          </button>
        </form>
      )}

      <section>
        <h2 className="mb-1">On the plate</h2>
        <ul>
          {draft.parts.map((p) => (
            <li key={p.key} className="flex items-center gap-2 border-t border-line py-2">
              <input
                aria-label="Part"
                className="flex-1"
                value={p.name}
                onChange={(e) => setPart(p.key, { name: e.target.value })}
              />
              <label className="flex w-28 items-center gap-1">
                <input
                  aria-label={`Grams of ${p.name}`}
                  inputMode="decimal"
                  className="tabular-nums"
                  placeholder="–"
                  value={p.grams}
                  onChange={(e) => setPart(p.key, { grams: e.target.value })}
                />
                <span className="text-muted">g</span>
              </label>
              <button
                type="button"
                aria-label={`Remove ${p.name}`}
                className="-mr-2 grid size-11 shrink-0 place-items-center text-muted"
                onClick={() => {
                  set({ parts: draft.parts.filter((q) => q.key !== p.key) });
                  setPartsChanged(true);
                }}
              >
                <X size={16} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-x-4">
          <button
            type="button"
            className="health-text"
            onClick={() =>
              set({ parts: [...draft.parts, { key: crypto.randomUUID(), name: '', grams: '' }] })
            }
          >
            Add a part
          </button>
          {partsChanged && (
            <button type="button" className="health-text" disabled={busy} onClick={again}>
              {busy ? 'Looking…' : 'Estimate again with these'}
            </button>
          )}
        </div>
        {partsChanged && (
          <p className="health-note">
            Changing a part doesn’t change the numbers until you estimate again.
          </p>
        )}
      </section>

      <p role="status" className="health-note empty:hidden">
        {problem}
      </p>
      <button
        type="button"
        className="health-main !bg-[var(--ink)] !text-[var(--page)]"
        disabled={!valid || busy}
        onClick={save}
      >
        Save
      </button>
      <button type="button" className="health-text text-muted" onClick={() => setDraft(undefined)}>
        Start again
      </button>
    </div>
  );
}

/** One of the likely numbers, to type over. Calories are sand and protein is blue. */
function Amount({
  label,
  tone,
  value,
  onChange,
}: {
  label: string;
  tone?: 'kcal' | 'protein';
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      <span
        className="mb-1 block text-xs font-semibold"
        style={tone && { color: `var(--${tone}-text)` }}
      >
        {label}
      </span>
      <input
        inputMode="decimal"
        className="!px-2 text-center tabular-nums"
        value={value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
