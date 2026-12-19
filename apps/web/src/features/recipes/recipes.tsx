'use client';

import type { Food } from '@lt/shared';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { KitchenScaleArt, PotArt } from '@/shared/health/art';
import { Empty } from '@/shared/health/empty';
import { useHealth } from '@/shared/health/health';
import { SignUpTo } from '@/shared/sign-in-link';
import { Editor } from './editor';
import { recipesOf } from './recipe-rules';
import { close, open, useOpen } from './use-open';

/** Your recipes, and the editor for one: weigh what goes in, then the finished pot (F5). */
export function Recipes() {
  const { state, log } = useHealth();
  const opened = useOpen();
  const recipe = log.foods.find((f) => f.id === opened && f.recipe !== null);

  if (state === 'ready' && (opened === 'new' || recipe)) {
    return <Editor key={recipe?.id ?? 'new'} recipe={recipe} onClose={close} />;
  }

  const { shown, hidden } = recipesOf(log.foods);
  const none = shown.length === 0 && hidden.length === 0;
  const start = (
    <button
      type="button"
      className="health-main !bg-[var(--ink)] !text-[var(--page)]"
      onClick={() => open('new')}
    >
      New recipe
    </button>
  );
  return (
    <main id="main" aria-busy={state === 'loading'} className="health-split">
      <div className="flex flex-col gap-4">
        <header className="health-top !pb-0">
          <h1>Recipes</h1>
          <Link href="/health/food" className="health-text text-muted">
            Back to food
          </Link>
        </header>
        {state === 'visitor' && <SignUpTo health>weigh your recipes and keep them</SignUpTo>}
        {state === 'offline' && (
          <p>Your recipes can’t be loaded. Connect once, and from then on this works offline.</p>
        )}
        {state === 'ready' && none && (
          <Empty art={<PotArt />} title="No recipes yet" action={start}>
            Weigh what goes into the pot, then the pot when it’s cooked. A portion is then logged by
            its weight, like any food.
          </Empty>
        )}
        {state === 'ready' && !none && (
          <>
            <p className="health-note">
              Weigh what goes into the pot, then the pot when it’s cooked. A portion is then logged
              by its weight, like any food.
            </p>
            {start}
            {shown.length > 0 && <RecipeList recipes={shown} />}
            {hidden.length > 0 && (
              <details>
                <summary className="health-text flex cursor-pointer items-center text-muted">
                  Hidden ({hidden.length})
                </summary>
                <RecipeList recipes={hidden} />
              </details>
            )}
          </>
        )}
      </div>
      <aside className="health-aside">
        <KitchenScaleArt digits="1,840 g" />
        <h2>Cook by weight</h2>
        <p>
          A pot of mansaf or lentil soup is one recipe. Log a bowl by weighing it, and the numbers
          follow from what went in.
        </p>
      </aside>
    </main>
  );
}

function RecipeList({ recipes }: { recipes: Food[] }) {
  return (
    <ul>
      {recipes.map((r) => (
        <li key={r.id} className="border-t border-line">
          <button
            type="button"
            className="flex min-h-14 w-full items-center gap-3 py-2 text-left"
            onClick={() => open(r.id)}
          >
            <span className="flex-1">
              <span className="block font-semibold">{r.name}</span>
              <span className="health-note tabular-nums">
                <span className="text-[var(--kcal-text)]">{r.per100g.kcal} kcal</span> ·{' '}
                <span className="text-[var(--protein-text)]">{r.per100g.protein} g protein</span>{' '}
                per 100 g
              </span>
            </span>
            <ChevronRight size={18} aria-hidden className="text-muted" />
          </button>
        </li>
      ))}
    </ul>
  );
}
