import { z } from 'zod';

/** How a try at a problem went. */
export const attemptResults = ['attempted', 'helped', 'solved'] as const;
export type AttemptResult = (typeof attemptResults)[number];

const slug = z.string().regex(/^[a-z0-9-]{1,120}$/);

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return true;
  }
  return false;
}

const noControlChars = (value: string) => !hasControlChars(value);

export const MAX_READ_SECTIONS = 100;

export const problemParamsSchema = z.object({ slug });
export const designParamsSchema = z.object({ slug });
export const chapterParamsSchema = z.object({ topic: slug, chapter: slug });

export const newAttemptSchema = z.object({
  result: z.enum(attemptResults),
  /** How sure you would be of solving it again, from 1 to 5. */
  confidence: z.number().int().min(1).max(5).optional(),
  minutes: z.number().int().min(1).max(600).optional(),
});
export type NewAttempt = z.infer<typeof newAttemptSchema>;

export const problemNotesSchema = z
  .object({
    starred: z.boolean(),
    notes: z.string().max(20_000),
    /** Names of your own lists that it is on. A list exists as long as a problem is on it. */
    lists: z.array(z.string().trim().min(1).max(60)).max(20),
  })
  .partial();
export type ProblemNotes = z.infer<typeof problemNotesSchema>;

export const newAnswerSchema = z.object({
  /** `topic/chapter/question`. The guides own the questions, so the API only checks the shape. */
  question: z.string().regex(/^[a-z0-9-]{1,120}(\/[a-z0-9-]{1,120}){2}$/),
  /** Whether you knew the answer before you looked. */
  knew: z.boolean(),
});
export type NewAnswer = z.infer<typeof newAnswerSchema>;

export const newDesignAttemptSchema = z.object({
  minutes: z.number().int().min(1).max(600).optional(),
  /** 0, 1 or 2 for each criterion. The rubric lives with the content, so only the shape is checked. */
  scores: z
    .record(slug, z.union([z.literal(0), z.literal(1), z.literal(2)]))
    .refine((scores) => Object.keys(scores).length > 0 && Object.keys(scores).length <= 20),
  /** What to do better next time. */
  notes: z.string().max(20_000).default(''),
});
export type NewDesignAttempt = z.infer<typeof newDesignAttemptSchema>;

export const runParamsSchema = z.object({
  list: z.string().trim().min(1).max(100).refine(noControlChars, 'Invalid list name'),
});

/** A problem list solved in random order. Saved whole after every step. */
export const runSchema = z
  .object({
    /** Slugs still to solve. The first one is next. */
    remaining: z.array(slug).max(1000),
    /** How many there were at the start. */
    total: z.number().int().min(1).max(1000),
  })
  .refine(({ remaining, total }) => remaining.length <= total);
export type Run = z.infer<typeof runSchema>;

export const readSectionsSchema = z.object({
  /** Heading ids. Empty when the chapter was only opened. */
  sections: z
    .array(z.string().trim().min(1).max(120).refine(noControlChars, 'Invalid section id'))
    .max(MAX_READ_SECTIONS),
});
export type ReadSections = z.infer<typeof readSectionsSchema>;

const marginNote = z.string().max(20_000);

/** A passage of a guide that you marked, a note of your own, or both. */
export const newMarginNoteSchema = z
  .object({
    topic: slug,
    chapter: slug,
    /** The id of the heading it is under. */
    section: z.string().min(1).max(200),
    /** The marked words. Empty for a note about the whole guide. */
    quote: z.string().max(5000),
    /** A few words in front of the quote, to find the right place if the quote comes up twice. */
    before: z.string().max(100),
    note: marginNote,
  })
  .refine(({ quote, note }) => quote.trim() !== '' || note.trim() !== '');
export type NewMarginNote = z.infer<typeof newMarginNoteSchema>;

export const marginNoteChangeSchema = z.object({ note: marginNote });
export type MarginNoteChange = z.infer<typeof marginNoteChangeSchema>;

export const completionSchema = z.object({ completed: z.boolean() });
export type Completion = z.infer<typeof completionSchema>;

export interface Attempt extends NewAttempt {
  id: string;
  at: string;
}

export interface ProblemProgress {
  slug: string;
  /** The best result so far, or null if it was never tried. */
  status: AttemptResult | null;
  /** From the latest attempt that gave one. */
  confidence: number | null;
  starred: boolean;
  notes: string;
  /** Names of your own lists that it is on. */
  lists: string[];
  /** Newest first. */
  attempts: Attempt[];
}

export interface ChapterProgress {
  topic: string;
  chapter: string;
  /** The parts that were read. */
  sections: string[];
  lastReadAt: string;
  /** When you marked it as completed, whatever parts you read. Null if you didn't. */
  completedAt: string | null;
}

export interface MarginNote extends NewMarginNote {
  id: string;
  at: string;
}

export interface QuestionProgress {
  question: string;
  /** Newest first. */
  answers: { knew: boolean; at: string }[];
}

/** A timed try at a system design problem, judged by yourself. */
export interface DesignAttempt extends NewDesignAttempt {
  id: string;
  slug: string;
  at: string;
}

/** Where you are in a list in random order. There is one for each list. */
export interface PracticeRun extends Run {
  list: string;
  updatedAt: string;
}

export interface PrepProgress {
  problems: ProblemProgress[];
  chapters: ChapterProgress[];
  questions: QuestionProgress[];
  /** Newest first. */
  designs: DesignAttempt[];
  /** The one you worked on last comes first. */
  runs: PracticeRun[];
  /** Oldest first. */
  marginNotes: MarginNote[];
}
