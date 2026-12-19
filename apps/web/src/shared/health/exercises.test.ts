import { expect, it } from 'vitest';
import { findExercise, starterExercises } from './exercises';

it('finds an exercise by any of its names, however it is spelled', () => {
  const exercises = [
    { name: 'Bicep curl', otherNames: [] },
    { name: 'Incline dumbbell press', otherNames: ['Incline DB Press'] },
    { name: 'Lat pulldown', otherNames: [] },
    { name: 'Lat pulldown close grip', otherNames: [] },
  ];
  const found = (name: string) => findExercise(name, exercises)?.name;
  expect(found('Biceps Curl')).toBe('Bicep curl');
  expect(found('BICEP CURLS')).toBe('Bicep curl');
  expect(found('incline db press')).toBe('Incline dumbbell press');
  expect(found('Latpull down close grip')).toBe('Lat pulldown close grip');
  expect(found('Lat Pulldown')).toBe('Lat pulldown');
  expect(found('Lat')).toBeUndefined();
});

it('has no two exercises with the same name in the list to start from', () => {
  for (const exercise of starterExercises) {
    for (const name of [exercise.name, ...exercise.otherNames]) {
      expect(findExercise(name, starterExercises)?.name, name).toBe(exercise.name);
    }
  }
});
