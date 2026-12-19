'use client';

import type { Food, FoodInput, ReadLabel } from '@lt/shared';
import { Camera } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LabelArt } from '@/shared/health/art';
import { change, useHealth } from '@/shared/health/health';
import { SignUpTo } from '@/shared/sign-in-link';
import { isVisitor } from '@/shared/visitor';
import { FoodForm } from './food-form';
import { barcodeOf, EMPTY, type Typed, typedOf } from './label-rules';
import { shrink } from './photo';

/** Whether labels can be read here: `offline` is no signal, `not-set-up` is no key on the server. */
type Available = 'checking' | 'yes' | 'not-set-up' | 'offline';

type Step =
  | { name: 'photo' }
  | { name: 'reading' }
  | { name: 'check'; label: ReadLabel }
  | { name: 'hand' }
  | { name: 'saved'; food: Food };

/**
 * A product nobody knows yet (F4): photograph its nutrition label, in Arabic or English, check what was
 * read, and it's saved as your food under its barcode. Opened as `/health/food/label?barcode=…`, or without one.
 */
export function Label() {
  const { state, log } = useHealth();
  const [barcode, setBarcode] = useState<string | null>(null);
  const [available, setAvailable] = useState<Available>('checking');
  const [step, setStep] = useState<Step>({ name: 'photo' });
  // The photo lives only here, to check the numbers against, and is gone when you leave.
  const [photo, setPhoto] = useState<string | null>(null);
  const [problem, setProblem] = useState<string>();

  useEffect(() => {
    setBarcode(barcodeOf(new URLSearchParams(window.location.search).get('barcode')));
    if (isVisitor()) return;
    fetch('/api/health/labels/ready', { signal: AbortSignal.timeout(10_000) })
      .then(async (response) => {
        if (!response.ok) throw new Error(String(response.status));
        const { ready } = (await response.json()) as { ready: boolean };
        setAvailable(ready ? 'yes' : 'not-set-up');
      })
      .catch(() => setAvailable('offline'));
  }, []);

  // Reading it again replaces the food you have under this barcode, keeping its id.
  const known = barcode ? log.foods.find((f) => f.barcode === barcode) : undefined;

  async function read(file: File | undefined) {
    if (!file) return;
    setProblem(undefined);
    let shrunk: string;
    try {
      shrunk = await shrink(file);
    } catch {
      setProblem('That photo can’t be opened. Try another.');
      return;
    }
    setPhoto(shrunk);
    setStep({ name: 'reading' });
    try {
      const response = await fetch('/api/health/labels', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ photo: shrunk }),
        signal: AbortSignal.timeout(90_000),
      });
      if (response.status === 503) {
        setAvailable('not-set-up');
        setStep({ name: 'hand' });
        return;
      }
      if (response.status === 422) {
        setProblem('No nutrition label could be read in that photo. Try again, closer and flat.');
        setStep({ name: 'photo' });
        return;
      }
      if (!response.ok) {
        setProblem('That didn’t work. Try again, or type it in by hand.');
        setStep({ name: 'photo' });
        return;
      }
      setStep({ name: 'check', label: (await response.json()) as ReadLabel });
    } catch {
      setAvailable('offline');
      setStep({ name: 'photo' });
    }
  }

  function save(value: FoodInput) {
    const id = known?.id ?? crypto.randomUUID();
    change({ kind: 'food', id, value });
    setPhoto(null);
    setStep({ name: 'saved', food: { ...value, id } });
  }

  const form = (start: Typed, source: 'label' | 'own', servings: Food['servings']) => (
    <FoodForm start={start} barcode={barcode} source={source} servings={servings} onSave={save} />
  );

  return (
    <main id="main" className="health-split" aria-busy={state === 'loading'}>
      <div className="flex flex-col gap-5">
        <header className="health-top !pb-0">
          <h1>{step.name === 'check' ? 'Check the numbers' : 'Read a label'}</h1>
          <Link href="/health/food?add=1" className="health-text text-muted">
            {step.name === 'saved' ? 'Done' : 'Cancel'}
          </Link>
        </header>
        {state === 'visitor' && (
          <SignUpTo health>read nutrition labels from a photo and keep your foods</SignUpTo>
        )}
        {state === 'offline' && (
          <p>Your foods can’t be loaded. Connect once, and from then on this works offline.</p>
        )}
        {state === 'ready' && (
          <>
            {barcode && step.name !== 'saved' && (
              <p className="health-note">
                {known ? (
                  <>
                    You already have <strong className="text-[var(--ink)]">{known.name}</strong>{' '}
                    under barcode {barcode}. Reading the label again replaces it.{' '}
                    <Link
                      href={`/health/food?add=1&food=${known.id}`}
                      className="health-text text-[var(--ink)]"
                    >
                      Log it
                    </Link>
                  </>
                ) : (
                  `Barcode ${barcode} isn’t known yet. It will be saved under it.`
                )}
              </p>
            )}

            {photo && (step.name === 'reading' || step.name === 'check') && (
              // biome-ignore lint/performance/noImgElement: a photo only on this phone, never sent to the image server
              <img
                src={`data:image/jpeg;base64,${photo}`}
                alt="The label"
                className="max-h-64 w-full rounded-[1.375rem] object-contain bg-[var(--raised)]"
              />
            )}

            {step.name === 'photo' && (
              <PhotoStep
                available={available}
                problem={problem}
                onPick={(file) => void read(file)}
                onHand={() => setStep({ name: 'hand' })}
              />
            )}
            {step.name === 'reading' && (
              <p role="status" className="health-note">
                Reading the label…
              </p>
            )}
            {step.name === 'check' && (
              <>
                <p className="health-note">
                  Read from the photo. Check each number against the label before saving.
                </p>
                {form(typedOf(step.label), 'label', step.label.servings)}
              </>
            )}
            {step.name === 'hand' && (
              <>
                {available === 'not-set-up' && (
                  <p className="health-note">
                    Reading labels from a photo isn’t set up yet. Type the numbers in from the
                    label.
                  </p>
                )}
                {form({ ...EMPTY, name: known?.name ?? '' }, 'own', [])}
              </>
            )}
            {step.name === 'saved' && (
              <section className="flex flex-col gap-3">
                <p>
                  <strong>{step.food.name}</strong> is saved as your food
                  {step.food.barcode && `, under barcode ${step.food.barcode}`}: 100 g gives{' '}
                  <span className="text-[var(--kcal-text)]">{step.food.per100g.kcal} kcal</span> and{' '}
                  <span className="text-[var(--protein-text)]">
                    {step.food.per100g.protein} g protein
                  </span>
                  .
                </p>
                <Link
                  href={`/health/food?add=1&food=${step.food.id}`}
                  className="health-main !bg-[var(--ink)] !text-[var(--page)]"
                >
                  Log it now
                </Link>
                <Link href="/health/food" className="health-text text-center">
                  Back to food
                </Link>
              </section>
            )}
          </>
        )}
      </div>
      <aside className="health-aside">
        <LabelArt />
        <h2>Read a label</h2>
        <p>
          Lay the packet flat, in good light, with the whole table in the photo. Arabic and English
          both work. You check every number before it is saved.
        </p>
      </aside>
    </main>
  );
}

function PhotoStep({
  available,
  problem,
  onPick,
  onHand,
}: {
  available: Available;
  problem: string | undefined;
  onPick: (file: File | undefined) => void;
  onHand: () => void;
}) {
  if (available === 'not-set-up') {
    return (
      <>
        <p className="health-note">
          Reading labels from a photo isn’t set up yet. You can type the numbers in from the label.
        </p>
        <button
          type="button"
          className="health-main !bg-[var(--ink)] !text-[var(--page)]"
          onClick={onHand}
        >
          Type it in by hand
        </button>
      </>
    );
  }
  return (
    <>
      {available === 'offline' && (
        <p className="health-note">
          No signal, so the label can’t be read now. Type it in by hand, or try again later.
        </p>
      )}
      <label className="health-main cursor-pointer gap-2 !bg-[var(--ink)] !text-[var(--page)] has-[:disabled]:opacity-45">
        <Camera size={20} aria-hidden />
        Photograph the label
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={available !== 'yes'}
          onChange={(e) => onPick(e.target.files?.[0])}
        />
      </label>
      <p className="health-note">
        Arabic or English. Get the whole nutrition table in, flat and sharp. The photo isn’t kept.
      </p>
      <p role="status" className="health-note empty:hidden">
        {problem}
      </p>
      <button type="button" className="health-text self-start" onClick={onHand}>
        Type it in by hand
      </button>
    </>
  );
}
