import { z } from 'zod';

/** How a try at a problem went. */
export const attemptResults = ['attempted', 'helped', 'solved'] as const;
export type AttemptResult = (typeof attemptResults)[number];

const slug = z.string().regex(/^[a-z0-9-]{1,120}$/);

export const problemParamsSchema = z.object({ slug });
export const chapterParamsSchema = z.object({ topic: slug, chapter: slug });

export const newAttemptSchema = z.object({
  result: z.enum(attemptResults),
  /** How sure you would be of solving it again, from 1 to 5. */
  confidence: z.number().int().min(1).max(5).optional(),
  minutes: z.number().int().min(1).max(600).optional(),
});
export type NewAttempt = z.infer<typeof newAttemptSchema>;

export const problemNotesSchema = z
  .object({ starred: z.boolean(), notes: z.string().max(20_000) })
  .partial();
export type ProblemNotes = z.infer<typeof problemNotesSchema>;

export const newAnswerSchema = z.object({
  /** `topic/chapter/question`. The guides own the questions, so the API only checks the shape. */
  question: z.string().regex(/^[a-z0-9-]{1,120}(\/[a-z0-9-]{1,120}){2}$/),
  /** Whether you knew the answer before you looked. */
  knew: z.boolean(),
});
export type NewAnswer = z.infer<typeof newAnswerSchema>;

export const readSectionsSchema = z.object({
  /** Heading ids. Empty when the chapter was only opened. */
  sections: z.array(z.string().min(1).max(200)).max(100),
});
export type ReadSections = z.infer<typeof readSectionsSchema>;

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
  /** Newest first. */
  attempts: Attempt[];
}

export interface ChapterProgress {
  topic: string;
  chapter: string;
  sections: string[];
  lastReadAt: string;
}

export interface QuestionProgress {
  question: string;
  /** Newest first. */
  answers: { knew: boolean; at: string }[];
}

export interface PrepProgress {
  problems: ProblemProgress[];
  chapters: ChapterProgress[];
  questions: QuestionProgress[];
}
