'use client';

import type { FoundFood, HealthLog, Meal } from '@lt/shared';
import Link from 'next/link';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { BarcodeArt } from '@/shared/health/art';
import type { Picked } from './add-food';
import { byBarcode } from './add-rules';
import { back, go } from './use-address';
import { useTop } from './use-top';

type Looking =
  | { state: 'idle' }
  | { state: 'looking'; code: string }
  | { state: 'unknown'; code: string }
  | { state: 'failed'; code: string };

/**
 * A barcode, scanned with the camera or typed. One among your foods is used straight away, offline;
 * else Open Food Facts is asked. Unknown everywhere: photograph the label, or add it by hand.
 */
export function Barcode({
  log,
  where,
  onPick,
}: {
  log: HealthLog;
  where: { date: string; meal: Meal };
  onPick: (picked: Picked) => void;
}) {
  useTop();
  const [looking, setLooking] = useState<Looking>({ state: 'idle' });
  const [typed, setTyped] = useState('');
  const valid = /^\d{6,14}$/.test(typed.trim());

  async function find(code: string) {
    const yours = byBarcode(log.foods, code);
    if (yours) return onPick({ food: yours });
    setLooking({ state: 'looking', code });
    try {
      const response = await fetch(`/api/health/food-search/barcode/${code}`, {
        signal: AbortSignal.timeout(15_000),
      });
      if (response.status === 404) return setLooking({ state: 'unknown', code });
      if (!response.ok) throw new Error(String(response.status));
      onPick({ found: (await response.json()) as FoundFood });
    } catch {
      setLooking({ state: 'failed', code });
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (valid) void find(typed.trim());
  }

  const scanning = looking.state === 'idle';
  return (
    <main id="main" className="health-split">
      <div className="flex flex-col gap-4">
        <header className="health-top !pb-0">
          <h1>Barcode</h1>
          <button type="button" className="health-text" onClick={() => back({ add: true })}>
            Back
          </button>
        </header>
        {scanning && <Camera onCode={(code) => void find(code)} />}
        <form onSubmit={submit} className="flex items-end gap-2">
          <label className="flex-1">
            <span className="health-label">Or type the number</span>
            <input
              inputMode="numeric"
              autoComplete="off"
              value={typed}
              onChange={(e) => setTyped(e.target.value.replace(/\D/g, ''))}
            />
          </label>
          <button type="submit" className="health-plain !w-auto" disabled={!valid}>
            Find
          </button>
        </form>
        <div role="status" className="empty:hidden">
          {looking.state === 'looking' && <p className="health-note">Looking up {looking.code}…</p>}
          {looking.state === 'failed' && (
            <p className="health-note">
              {looking.code} isn’t among your foods, and there’s no connection to look further.{' '}
              <button type="button" className="underline" onClick={() => void find(looking.code)}>
                Try again
              </button>
            </p>
          )}
          {looking.state === 'unknown' && (
            <section className="health-card flex flex-col gap-3">
              <p>{looking.code} isn’t known anywhere yet.</p>
              <Link
                href={`/health/food/label?${new URLSearchParams({ barcode: looking.code, ...where })}`}
                className="health-main food-add"
              >
                Photograph the label
              </Link>
              <button
                type="button"
                className="health-plain"
                onClick={() => go({ add: true, ...where, step: 'hand', barcode: looking.code })}
              >
                Add by hand
              </button>
            </section>
          )}
        </div>
        {looking.state !== 'idle' && looking.state !== 'looking' && (
          <button
            type="button"
            className="health-text text-muted"
            onClick={() => setLooking({ state: 'idle' })}
          >
            Scan another
          </button>
        )}
      </div>
      <aside className="health-aside">
        <BarcodeArt />
        <h2>Scan it</h2>
        <p>
          Hold the barcode inside the frame, in good light. Known products come with their numbers;
          an unknown one can be read from its label and kept under that barcode.
        </p>
      </aside>
    </main>
  );
}

/** The back camera, read a few times a second until a barcode shows. */
function Camera({ onCode }: { onCode: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [problem, setProblem] = useState<string>();
  const found = useRef(onCode);
  found.current = onCode;

  useEffect(() => {
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setProblem('This browser can’t use the camera here. Type the number instead.');
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
      } catch {
        setProblem('The camera isn’t allowed. Type the number instead.');
        return;
      }
      if (stopped || !video.current) return stop();
      video.current.srcObject = stream;
      await video.current.play().catch(() => {});
      const detector = await newDetector();
      const read = async () => {
        if (stopped || !video.current) return;
        const codes = await detector.detect(video.current).catch(() => []);
        const code = codes.find((c) => /^\d{6,14}$/.test(c.rawValue))?.rawValue;
        if (code) {
          stop();
          found.current(code);
        } else timer = setTimeout(read, 250);
      };
      void read();
    }
    function stop() {
      stopped = true;
      clearTimeout(timer);
      for (const track of stream?.getTracks() ?? []) track.stop();
    }
    void start();
    return stop;
  }, []);

  if (problem) return <p className="health-note">{problem}</p>;
  return (
    <div className="food-camera">
      <video ref={video} muted playsInline aria-label="Camera" />
      <span aria-hidden />
    </div>
  );
}

/**
 * The scanner. Safari on iPhone has no built-in one, so it's zxing in WebAssembly, loaded only when
 * the camera opens. The wasm file is part of the build, so it is kept for offline use like the rest.
 */
async function newDetector() {
  const { BarcodeDetector, prepareZXingModule } = await import('barcode-detector/ponyfill');
  const wasm = new URL('zxing-wasm/reader/zxing_reader.wasm', import.meta.url).href;
  prepareZXingModule({
    overrides: {
      locateFile: (path: string, prefix: string) => (path.endsWith('.wasm') ? wasm : prefix + path),
    },
  });
  return new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
}
