/** Names a question by its own words, so moving it around doesn't lose your answers. */
export const questionId = (question: string) =>
  question
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 100)
    .replace(/^-|-$/g, '');

/** The self-test questions of a guide, with their answers in Markdown. */
export const selfTestsIn = (body: string) =>
  [...body.matchAll(/<SelfTest question="([^"]+)">\n([\s\S]*?)<\/SelfTest>/g)].map(
    ([, question = '', answer = '']) => ({ question, answer: answer.trim() }),
  );
