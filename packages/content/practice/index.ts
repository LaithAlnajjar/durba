import type { TopicPractice } from '../src/practice';
import { arraysStrings } from './arrays-strings';
import { complexity } from './complexity';
import { hashing } from './hashing';
import { solvingProblems } from './solving-problems';

/** Practice lists in study order. Add a topic here when its guides are written. */
export const practice: TopicPractice[] = [solvingProblems, complexity, arraysStrings, hashing];
