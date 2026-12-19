import type { Equipment, ExerciseInput, Muscle, WeightUnit } from '@lt/shared';

interface Starter {
  name: string;
  otherNames: string[];
  muscles: Muscle[];
  equipment: Equipment;
}

const list = (
  equipment: Equipment,
  ...rows: [name: string, muscles: Muscle[], ...otherNames: string[]][]
): Starter[] =>
  rows.map(([name, muscles, ...otherNames]) => ({ name, otherNames, muscles, equipment }));

/** Common exercises, so adding one only takes its name. Each copy you add is yours to change. */
export const starterExercises: Starter[] = [
  ...list(
    'barbell',
    ['Bench press', ['chest', 'triceps'], 'Bench', 'Barbell bench press', 'Flat bench press'],
    ['Incline bench press', ['chest', 'shoulders'], 'Incline press', 'Incline barbell press'],
    ['Close-grip bench press', ['triceps', 'chest'], 'CGBP'],
    ['Overhead press', ['shoulders', 'triceps'], 'OHP', 'Military press', 'Barbell shoulder press'],
    ['Barbell row', ['back', 'biceps'], 'Bent-over row', 'BB row'],
    ['Deadlift', ['back', 'hamstrings', 'glutes', 'lower-back'], 'Conventional deadlift'],
    ['Romanian deadlift', ['hamstrings', 'glutes'], 'RDL', 'Barbell RDL', 'Stiff-leg deadlift'],
    ['Squat', ['quads', 'glutes'], 'Back squat', 'Barbell squat'],
    ['Front squat', ['quads']],
    ['Hip thrust', ['glutes'], 'Barbell hip thrust'],
    ['Barbell curl', ['biceps'], 'BB curl', 'EZ bar curl'],
    ['Skull crusher', ['triceps'], 'Lying triceps extension'],
    ['Shrug', ['traps'], 'Barbell shrug', 'Dumbbell shrug', 'DB shrug'],
  ),
  ...list(
    'dumbbell',
    ['Dumbbell bench press', ['chest', 'triceps'], 'DB press', 'DB bench press', 'Flat DB press'],
    [
      'Incline dumbbell press',
      ['chest', 'shoulders'],
      'Incline DB press',
      'Incline DB bench press',
    ],
    ['Dumbbell shoulder press', ['shoulders', 'triceps'], 'DB shoulder press', 'Seated DB press'],
    ['Dumbbell row', ['back', 'biceps'], 'DB row', 'One-arm row', 'Single-arm DB row'],
    ['Lateral raise', ['shoulders'], 'Side raise', 'Side lateral raise', 'DB lateral raise'],
    ['Rear delt fly', ['shoulders'], 'Reverse fly', 'Rear delt raise'],
    ['Dumbbell fly', ['chest'], 'DB fly', 'Chest fly', 'Dumbbell flies'],
    ['Bicep curl', ['biceps'], 'Curl', 'Dumbbell curl', 'DB curl', 'DB bicep curl'],
    ['Hammer curl', ['biceps'], 'DB hammer curl'],
    ['Incline curl', ['biceps'], 'Incline DB curl', 'Incline dumbbell curl'],
    ['Dumbbell RDL', ['hamstrings', 'glutes'], 'DB RDL', 'Dumbbell Romanian deadlift'],
    ['Lunge', ['quads', 'glutes'], 'Walking lunge', 'DB lunge', 'Dumbbell lunge'],
    ['Bulgarian split squat', ['quads', 'glutes'], 'Split squat', 'BSS'],
    ['Goblet squat', ['quads', 'glutes']],
  ),
  ...list(
    'machine',
    ['Chest press', ['chest', 'triceps'], 'Machine chest press', 'Machine press'],
    ['Incline machine press', ['chest', 'shoulders'], 'Machine incline press'],
    ['Machine shoulder press', ['shoulders', 'triceps'], 'Shoulder press'],
    ['Pec deck', ['chest'], 'Machine fly', 'Pec fly'],
    ['Reverse pec deck', ['shoulders'], 'Machine rear delt fly'],
    ['Chest-supported row', ['back', 'biceps'], 'Machine row', 'T-bar row', 'CS row'],
    ['Leg press', ['quads', 'glutes']],
    ['Hack squat', ['quads', 'glutes']],
    ['Leg extension', ['quads'], 'Quad extension'],
    ['Leg curl', ['hamstrings'], 'Hamstring curl', 'Lying leg curl', 'Seated leg curl'],
    ['Calf raise', ['calves'], 'Standing calf raise', 'Seated calf raise'],
    ['Hip abduction', ['glutes'], 'Abductor'],
    ['Back extension', ['lower-back', 'glutes'], 'Hyperextension'],
  ),
  ...list(
    'cable',
    ['Lat pulldown', ['back', 'biceps'], 'Pulldown', 'Wide-grip lat pulldown'],
    [
      'Close-grip lat pulldown',
      ['back', 'biceps'],
      'Lat pulldown close grip',
      'Close grip pulldown',
      'Neutral grip pulldown',
    ],
    [
      'Seated row',
      ['back', 'biceps'],
      'Cable row',
      'Seated cable row',
      'Seated row medium',
      'Seated row medium grip',
    ],
    ['Face pull', ['shoulders', 'traps']],
    ['Cable fly', ['chest'], 'Cable crossover'],
    ['Cable lateral raise', ['shoulders']],
    ['Cable curl', ['biceps'], 'Cable bicep curl'],
    ['Triceps pressdown', ['triceps'], 'Pressdown', 'Pushdown', 'Rope pushdown', 'Rope pressdown'],
    [
      'Overhead triceps extension',
      ['triceps'],
      'Cable overhead extension',
      'Overhead extension',
      'DB overhead extension',
    ],
    ['Cable crunch', ['abs']],
    ['Cable kickback', ['glutes']],
  ),
  ...list(
    'bodyweight',
    ['Pull-up', ['back', 'biceps'], 'Pullup'],
    ['Chin-up', ['back', 'biceps'], 'Chinup'],
    ['Push-up', ['chest', 'triceps'], 'Pushup'],
    ['Dip', ['chest', 'triceps']],
    ['Hanging leg raise', ['abs'], 'Leg raise', 'Hanging knee raise'],
    ['Sit-up', ['abs'], 'Crunch'],
    ['Plank', ['abs']],
  ),
];

/** The usual step in weight, both dumbbells together. */
const STEPS: Record<WeightUnit, Record<Equipment, number>> = {
  kg: { barbell: 2.5, dumbbell: 5, machine: 5, cable: 5, bodyweight: 2.5 },
  lb: { barbell: 5, dumbbell: 10, machine: 10, cable: 5, bodyweight: 5 },
};
export const usualStep = (equipment: Equipment, unit: WeightUnit): number => STEPS[unit][equipment];

/** A new exercise of your own: from the list above, or from only a name. */
export const newExercise = (
  { name, otherNames, muscles, equipment }: Starter,
  unit: WeightUnit,
): ExerciseInput => ({
  name,
  otherNames,
  muscles,
  equipment,
  unit,
  step: usualStep(equipment, unit),
  repMin: 8,
  repMax: 12,
  hidden: false,
});

export const unknownExercise = (name: string): Starter => ({
  name,
  otherNames: [],
  muscles: [],
  equipment: 'machine',
});

export const muscleNames: Record<Muscle, string> = {
  chest: 'Chest',
  back: 'Back',
  traps: 'Traps',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  abs: 'Abs',
  'lower-back': 'Lower back',
  glutes: 'Glutes',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  calves: 'Calves',
};

interface Named {
  name: string;
  otherNames: string[];
}

/** The exercise with this name. "Biceps Curl" and "bicep curls" are the same one. */
export const findExercise = <T extends Named>(name: string, exercises: T[]): T | undefined =>
  exercises.find((e) => [e.name, ...e.otherNames].some((n) => nameKey(n) === nameKey(name)));

/** Without capitals, spaces, marks and plurals. */
const nameKey = (name: string) =>
  name
    .toLowerCase()
    .split(/[^\p{L}\d]+/u)
    .map((word) => word.replace(/s$/, ''))
    .join('');
