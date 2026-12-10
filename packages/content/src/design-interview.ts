/** Whole systems, or a few classes in code. */
export const designKinds = ['high-level', 'low-level'] as const;
export type DesignKind = (typeof designKinds)[number];

/** One stretch of a design interview. */
export interface Phase {
  title: string;
  minutes: number;
  /** What to have on the board when it ends. */
  goal: string;
}

export const phases: Record<DesignKind, Phase[]> = {
  'high-level': [
    {
      title: 'Scope',
      minutes: 6,
      goal: 'Three things it must do, what you leave out, and two goals with numbers.',
    },
    {
      title: 'Rough numbers',
      minutes: 3,
      goal: 'Requests per second, data per year, and what they tell you.',
    },
    {
      title: 'API and data',
      minutes: 8,
      goal: 'The main calls, the tables, and the question each index answers.',
    },
    {
      title: 'The whole path',
      minutes: 8,
      goal: 'A simple design that works from end to end, for every thing it must do.',
    },
    {
      title: 'Go deep',
      minutes: 11,
      goal: 'The one or two hardest parts, with the choice you made and what it costs.',
    },
    {
      title: 'Wrap up',
      minutes: 4,
      goal: 'What fails first, how you would notice, and what you would do next.',
    },
  ],
  'low-level': [
    { title: 'Scope', minutes: 5, goal: 'What it must do, shown as two or three example calls.' },
    {
      title: 'Objects',
      minutes: 4,
      goal: 'A few classes, and one sentence on what each is responsible for.',
    },
    {
      title: 'Rules',
      minutes: 4,
      goal: 'What must always be true, and the class that makes sure of it.',
    },
    {
      title: 'Code',
      minutes: 14,
      goal: 'The main path, written out and working. Small parts can wait.',
    },
    {
      title: 'Test',
      minutes: 5,
      goal: 'One normal case and the edge cases, walked through line by line.',
    },
    { title: 'Change it', minutes: 3, goal: 'One new requirement, and which lines would change.' },
  ],
};

/** One thing to judge your own answer by. */
export interface Criterion {
  id: string;
  title: string;
  /** What 0, 1 and 2 look like. */
  levels: [string, string, string];
}

export const rubric: Record<DesignKind, Criterion[]> = {
  'high-level': [
    {
      id: 'scope',
      title: 'Scope',
      levels: [
        'Started drawing at once.',
        'Asked some questions, but the goals stayed vague.',
        'Agreed on what it does, what it doesn’t, and goals with numbers.',
      ],
    },
    {
      id: 'numbers',
      title: 'Numbers',
      levels: [
        'None, or never used.',
        'Worked out, but nothing followed from them.',
        'A choice in the design rests on them.',
      ],
    },
    {
      id: 'data',
      title: 'API and data',
      levels: [
        'Boxes only, no calls and no tables.',
        'Calls and tables, but keys or indexes are missing.',
        'Every question the system must answer has a call and an index.',
      ],
    },
    {
      id: 'path',
      title: 'The whole path',
      levels: [
        'Some requirement has no path through the drawing.',
        'All work, but I skipped a step when I told it.',
        'I can follow each request from the tap to the answer.',
      ],
    },
    {
      id: 'choices',
      title: 'Choices',
      levels: [
        'Named tools without saying why.',
        'Gave reasons, but no other way and no cost.',
        'Compared two ways, chose one, and said what it costs.',
      ],
    },
    {
      id: 'failure',
      title: 'Failure',
      levels: [
        'Everything always works.',
        'Mentioned failures, but not what the user sees.',
        'Said what breaks, what the user sees, and how we notice.',
      ],
    },
    {
      id: 'time',
      title: 'Time and talk',
      levels: [
        'Ran out of time, or was silent for long.',
        'Got through it, but one part ate the rest.',
        'Kept to the plan and said what I was doing.',
      ],
    },
  ],
  'low-level': [
    {
      id: 'scope',
      title: 'Scope',
      levels: [
        'Started coding at once.',
        'Asked some questions, but wrote no examples.',
        'Agreed on example calls before any class.',
      ],
    },
    {
      id: 'objects',
      title: 'Responsibilities',
      levels: [
        'One class does everything.',
        'Several classes, but some only pass calls on.',
        'I can say in one sentence what each class is for.',
      ],
    },
    {
      id: 'rules',
      title: 'Rules',
      levels: [
        'Callers can break it from outside.',
        'Checked in some places, forgotten in others.',
        'Each rule is kept in one place, and nothing gets around it.',
      ],
    },
    {
      id: 'code',
      title: 'Working code',
      levels: [
        'The main path doesn’t run.',
        'It runs, but edge cases fail.',
        'It runs, and reads well without comments.',
      ],
    },
    {
      id: 'tests',
      title: 'Tests',
      levels: [
        'Never checked.',
        'Walked through the normal case.',
        'Tried the edges, and time or chance can be controlled.',
      ],
    },
    {
      id: 'change',
      title: 'Change',
      levels: [
        'A new rule means a rewrite.',
        'It fits, but touches several classes.',
        'It goes in one obvious place, with nothing built in advance.',
      ],
    },
    {
      id: 'time',
      title: 'Time and talk',
      levels: [
        'Ran out of time, or was silent for long.',
        'Got through it, but one part ate the rest.',
        'Kept to the plan and said what I was doing.',
      ],
    },
  ],
};

/** The phase you should be in after some minutes. After the last one, the time is up. */
export function phaseAt(plan: Phase[], minutes: number): number | 'over' {
  let end = 0;
  for (const [i, phase] of plan.entries()) {
    end += phase.minutes;
    if (minutes < end) return i;
  }
  return 'over';
}

export const totalMinutes = (plan: Phase[]): number => plan.reduce((sum, p) => sum + p.minutes, 0);
