import Link from 'next/link';
import type { ReactNode } from 'react';
import { LogoMark } from '@/shared/logo';
import { ArchedWindow, Cornice, Door, FlowerBox, Lantern, Plant, StreetLamp } from '@/shared/town';
import { HomeStreet } from './street';
import { TryASet } from './try-a-set';

/**
 * Durba's front door for visitors: what the name means, both rooms to try without an account, and
 * how one account opens both. People who are signed in never see it: `proxy.ts` sends them on. `rain`
 * is Prep's question, which the page passes in from the landing feature.
 */
export function Homepage({ rain }: { rain: ReactNode }) {
  return (
    <>
      <main id="main" className="hp">
        <section className="hp-hero" aria-labelledby="hp-title">
          <div className="hp-hero-words">
            <p className="hp-eyebrow">
              Durba ·{' '}
              <span lang="ar" dir="rtl">
                دُرْبَة
              </span>{' '}
              · skill that comes from practice
            </p>
            <h1 id="hp-title">Get good at hard things by coming back to them</h1>
            <p className="hp-lede">
              Durba is a quiet place to practise. Interview prep where every pattern you learn
              lights a window, and a training log that remembers what you lifted last time.
            </p>
            <div className="hp-actions">
              <Link href="/register" className="main-button">
                Create your account
              </Link>
              <a href="#try" className="hp-second">
                Try it first
              </a>
            </div>
          </div>
          <HomeStreet />
        </section>

        <section className="hp-word" aria-label="What Durba means">
          <p className="hp-word-arabic" lang="ar" dir="rtl">
            دُرْبَة
          </p>
          <div>
            <p>
              <strong>Durba</strong>, said <em>DOOR-ba</em>. An Arabic noun: habit, skill gained
              through practice, and the boldness to take on any matter.
            </p>
            <p className="hp-muted">
              It shares a root with{' '}
              <span lang="ar" dir="rtl">
                درب
              </span>
              , a path. You become capable by walking the same way again until it is yours.
            </p>
          </div>
        </section>

        <section id="try" className="hp-try" aria-labelledby="hp-try-title">
          <div className="hp-intro">
            <h2 id="hp-try-title">Have a go. No account needed.</h2>
            <p>
              Both rooms are open. Walk through a real interview question, log a set. Make an
              account only when you want to keep it.
            </p>
          </div>
          {rain}
          <div className="hp-gym hp-gym-band">
            <div className="hp-gym-words">
              <span className="hp-gym-sign">Durba Health</span>
              <h3>Log a set between lifts</h3>
              <p>
                Last time’s weight and reps are already there. Lift, change a number if you need to,
                then tap.
              </p>
              <Link href="/health" className="hp-more">
                Open Health
              </Link>
            </div>
            <TryASet />
          </div>
        </section>

        <section className="hp-rooms" aria-labelledby="hp-rooms-title">
          <div className="hp-intro">
            <h2 id="hp-rooms-title">Two rooms. One key.</h2>
            <p>
              Use one, or both. Each has its own home, its own setup and its own look, and neither
              gets in the other’s way.
            </p>
          </div>
          <div className="hp-rooms-pair">
            <article className="hp-room hp-room-prep" aria-labelledby="hp-prep-title">
              <div>
                <PrepWindows />
                <h3 id="hp-prep-title">The patterns behind coding interviews</h3>
                <p>Topics are streets, guides are houses, and what you know is lit.</p>
                <ol>
                  <li>Read a guide that teaches the pattern behind a family of questions.</li>
                  <li>Solve its problems, with one hint at a time if you get stuck.</li>
                  <li>Come back when a review is due, until the window stays lit.</li>
                </ol>
                <Link href="/prep" className="main-button">
                  Open Prep
                </Link>
              </div>
            </article>
            <article className="hp-room hp-room-health hp-gym" aria-labelledby="hp-health-title">
              <div>
                <Plates />
                <h3 id="hp-health-title">Training, food and weight that add up</h3>
                <p>Coral is training, sand is calories, blue is protein. That’s it.</p>
                <ol>
                  <li>Log a set in two taps, between lifts, without leaving the screen.</li>
                  <li>Log meals by weight, by barcode, or as a rough estimate from a photo.</li>
                  <li>Weigh in, and your calorie target adjusts to what really happens.</li>
                </ol>
                <Link href="/health" className="hp-gym-button">
                  Open Health
                </Link>
              </div>
            </article>
          </div>
        </section>

        <section className="hp-key" aria-labelledby="hp-key-title">
          <h2 id="hp-key-title">How the key works</h2>
          <ol>
            <li>
              <KeyPicture step={1} />
              <h3>Make an account</h3>
              <p>An email and a password. Nothing else to answer yet.</p>
            </li>
            <li>
              <KeyPicture step={2} />
              <h3>Walk into a room</h3>
              <p>Each room asks only what it needs, the first time you go in.</p>
            </li>
            <li>
              <KeyPicture step={3} />
              <h3>Come back</h3>
              <p>Durba opens where you left off. Switch rooms from the window at the top.</p>
            </li>
          </ol>
        </section>

        <section className="hp-principles" aria-labelledby="hp-principles-title">
          <h2 id="hp-principles-title" className="sr-only">
            What Durba holds to
          </h2>
          <ul>
            <li>
              <h3>Rooms of their own</h3>
              <p>Prep and Health each have their own home and setup. Use one or both.</p>
            </li>
            <li>
              <h3>Lit means known</h3>
              <p>You always see what you’ve learned and what’s left.</p>
            </li>
            <li>
              <h3>No streaks</h3>
              <p>Nothing to protect, nothing to lose. Come back when you can.</p>
            </li>
            <li>
              <h3>On your phone</h3>
              <p>Install it like an app. It keeps working at the gym with a weak signal.</p>
            </li>
          </ul>
        </section>
      </main>

      <footer className="hp-end">
        <div className="hp-end-ask">
          <h2>Light your first window</h2>
          <Link href="/register" className="main-button">
            Create your account
          </Link>
          <p>
            Already have one? <Link href="/login">Sign in</Link>
          </p>
        </div>
        <svg viewBox="0 0 1200 140" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <Plant x={70} ground={140} kind="olive" size={1.2} seed={2} />
          <StreetLamp x={250} ground={140} h={120} />
          <Plant x={480} ground={140} kind="flowers" seed={7} />
          <Plant x={515} ground={140} seed={3} size={0.9} />
          <Plant x={690} ground={140} kind="flowers" seed={12} size={1.1} />
          <StreetLamp x={930} ground={140} h={120} />
          <Plant x={1130} ground={140} kind="olive" size={1} seed={9} />
        </svg>
        <div className="hp-end-foot">
          <p className="hp-mark">
            <LogoMark />
            <span>
              Durba{' '}
              <span lang="ar" dir="rtl">
                دُرْبَة
              </span>
            </span>
          </p>
          <nav aria-label="Durba">
            <Link href="/prep">Prep</Link>
            <Link href="/health">Health</Link>
            <Link href="/login">Sign in</Link>
            <Link href="/register">Create account</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}

/** Three windows of a Prep house: two lit, one still dark. */
function PrepWindows() {
  const wall = 'var(--wall-1)';
  return (
    <svg viewBox="0 0 240 120" className="hp-room-picture" aria-hidden="true">
      <rect x="0" y="12" width="240" height="108" fill={wall} />
      <Cornice x={0} y={12} w={240} />
      {[0, 1, 2].map((i) => (
        <ArchedWindow key={i} x={36 + i * 66} sill={104} w={36} h={56} lit={i < 2} wall={wall} />
      ))}
      <FlowerBox x={96} y={108} w={48} seed={5} />
    </svg>
  );
}

/** A loaded bar, end on: Health's coral plates. */
function Plates() {
  return (
    <svg viewBox="0 0 240 120" className="hp-room-picture" aria-hidden="true">
      <rect x="0" y="112" width="240" height="8" rx="2" fill="var(--gym-trim)" />
      <rect x="10" y="57" width="220" height="7" rx="3" fill="var(--gym-bar)" />
      {[18, 196].map((x) => (
        <g key={x} fill="var(--gym-coral)">
          <rect x={x} y="20" width="18" height="80" rx="3" />
          <rect x={x === 18 ? 38 : 182} y="30" width="12" height="60" rx="3" />
        </g>
      ))}
      <rect x="54" y="54" width="8" height="13" rx="1" fill="var(--gym-bar)" />
      <rect x="178" y="54" width="8" height="13" rx="1" fill="var(--gym-bar)" />
      <path d="M90 112v-40M150 112v-40" stroke="var(--gym-iron)" strokeWidth="5" />
    </svg>
  );
}

/** One small scene for each step: a door, two doors, a lantern lit for your return. */
function KeyPicture({ step }: { step: 1 | 2 | 3 }) {
  return (
    <svg viewBox="0 0 200 120" className="hp-key-picture" aria-hidden="true">
      <rect x="0" y="112" width="200" height="8" fill="var(--pavement)" />
      {step === 1 && (
        <>
          <rect x="50" y="10" width="100" height="102" fill="var(--wall-2)" />
          <Door x={76} ground={112} w={48} h={80} colour="var(--wood)" lit={false} />
          <Plant x={34} ground={112} kind="flowers" seed={4} />
        </>
      )}
      {step === 2 && (
        <>
          <rect x="10" y="20" width="88" height="92" fill="var(--wall-1)" />
          <Door x={30} ground={112} w={48} h={76} colour="var(--wood)" lit />
          <rect x="102" y="28" width="88" height="84" fill="var(--gym-wall)" />
          <Door x={122} ground={112} w={48} h={72} colour="var(--gym-door)" lit />
        </>
      )}
      {step === 3 && (
        <>
          <rect x="40" y="10" width="120" height="102" fill="var(--wall-4)" />
          <ArchedWindow x={64} sill={70} w={28} h={42} lit wall="var(--wall-4)" />
          <ArchedWindow x={108} sill={70} w={28} h={42} lit wall="var(--wall-4)" />
          <Lantern x={100} y={84} lit />
          <Plant x={170} ground={112} seed={6} />
        </>
      )}
    </svg>
  );
}
