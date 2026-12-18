'use client';

import { useState } from 'react';

/** Minus, a number, plus. Tap the number to type it, which is the only quick way to a new weight. */
export function NumberField({
  of,
  value,
  step,
  min = 0,
  max,
  label,
  onChange,
}: {
  of: 'weight' | 'reps';
  value: number | null;
  step: number;
  min?: number;
  max: number;
  label: string;
  onChange: (value: number) => void;
}) {
  const [typed, setTyped] = useState<string>();
  const from = value ?? 0;
  const change = (to: number) => onChange(Math.min(max, Math.max(min, Math.round(to * 100) / 100)));

  function type(text: string) {
    setTyped(text);
    const number = Number(text.replace(',', '.'));
    if (text.trim() !== '' && number >= min && number <= max) {
      onChange(of === 'reps' ? Math.round(number * 2) / 2 : number);
    }
  }

  return (
    <div className="log-stepper" data-of={of}>
      <button type="button" aria-label={`Less ${of}`} onClick={() => change(from - step)}>
        −
      </button>
      <input
        inputMode="decimal"
        aria-label={label}
        placeholder="–"
        value={typed ?? value ?? ''}
        onFocus={(e) => e.target.select()}
        onChange={(e) => type(e.target.value)}
        onBlur={() => setTyped(undefined)}
      />
      <button type="button" aria-label={`More ${of}`} onClick={() => change(from + step)}>
        +
      </button>
    </div>
  );
}
