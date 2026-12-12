import { listNames } from '@lt/content/lists';
import { expect, it } from 'vitest';
import { preferenceOptions } from './preference-options';
import { preferencesScript } from './preferences-script';

/** What the script puts on <html> when the browser has this saved. */
function run(saved: Record<string, string>, cookie = 'lt_signed_in=1') {
  const dataset: Record<string, string> = {};
  const storage = { getItem: (key: string) => saved[key] ?? null };
  new Function('document', 'localStorage', preferencesScript)(
    { documentElement: { dataset }, cookie },
    storage,
  );
  return dataset;
}

it('starts with the defaults, also when something unknown is saved', () => {
  const defaults = { theme: 'dark', code: 'python', list: 'durbaMain' };
  expect(run({})).toEqual(defaults);
  expect(run({ 'lt:theme': 'pink', 'lt:list': 'coreSkills' })).toEqual(defaults);
});

it('shows Python to browsers that still have the old "both" saved', () => {
  expect(run({ 'lt:code': 'both' }).code).toBe('python');
});

it('brings back every choice you can make', () => {
  for (const [key, options] of Object.entries(preferenceOptions)) {
    for (const option of options) expect(run({ [`lt:${key}`]: option })[key]).toBe(option);
  }
});

it('offers every list except Core Skills', () => {
  const { coreSkills, ...lists } = listNames;
  expect([...preferenceOptions.list].sort()).toEqual(Object.keys(lists).sort());
});

it('marks visitors, so pages can leave out what needs an account', () => {
  expect(run({})).not.toHaveProperty('visitor');
  expect(run({}, 'other=1')).toHaveProperty('visitor');
});
