export const levelNames = {
  junior: 'New grad and junior',
  mid: 'Mid level',
  senior: 'Senior',
} as const;
export type Level = keyof typeof levelNames;

export const roundNames = {
  assessment: 'Online assessment',
  phone: 'Phone screen',
  onsite: 'Onsite or virtual onsite',
} as const;
export type Round = keyof typeof roundNames;

/** A first-person interview report that we read and summed up ourselves. No text is copied. */
export interface Report {
  /** The name of a company in evidence/companies.ts. */
  company: string;
  url: string;
  /** The month of the interview as `2026-10`, or of the post if it doesn't say. */
  date: string;
  role: string;
  /** Left out when the report doesn't say. */
  level?: Level;
  /** Asked for in this report. Only problems it names or describes beyond doubt. */
  asked: {
    /** A LeetCode slug, also when the problem isn't in our bank. */
    slug: string;
    /** Left out when the report doesn't say. */
    round?: Round;
    /** How it differed from the problem on LeetCode. Missing if it was the same. */
    variant?: string;
  }[];
  /** True once you have looked at the source. */
  reviewed: boolean;
}

export interface Company {
  name: string;
  /** What its interviews are like, each with the page that says so. */
  format: FormatNote[];
}

export interface FormatNote {
  /** In our own words. */
  text: string;
  url: string;
  /** Who says it, such as "Google's careers page" or "A candidate". */
  source: string;
  /** The month it was written as `2026-10`, or the month we read it if the page has no date. */
  date: string;
}

/** The last part of a company's address: `two-sigma` for Two Sigma. */
export const companySlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** A problem that companies asked, with every report that still counts. The latest comes first. */
export interface AskedProblem {
  slug: string;
  reports: Report[];
  /** In the order of the latest report. */
  companies: string[];
  /** The month of the latest report. */
  last: string;
  /** Higher when it was asked more often and more recently. */
  score: number;
}

/** Reports older than two years on `today` no longer count. */
export function recentReports(reports: readonly Report[], today: string, months = 24): Report[] {
  return reports.filter((r) => monthsBetween(r.date, today) <= months);
}

/**
 * Every problem in the reports, the most likely to come up first. A report loses about two thirds of
 * its weight in 18 months, so one from last month beats an old one, and two old ones can beat it.
 */
export function askedProblems(reports: readonly Report[], today: string): AskedProblem[] {
  const latestFirst = reports.toSorted((a, b) => b.date.localeCompare(a.date));
  const pairs = latestFirst.flatMap((report) =>
    [...new Set(report.asked.map((a) => a.slug))].map((slug) => ({ slug, report })),
  );
  return [...Map.groupBy(pairs, (p) => p.slug)]
    .map(([slug, found]) => {
      const about = found.map((p) => p.report);
      return {
        slug,
        reports: about,
        companies: [...new Set(about.map((r) => r.company))],
        last: about[0]?.date ?? '',
        score: about.reduce((sum, r) => sum + Math.exp(-monthsBetween(r.date, today) / 18), 0),
      };
    })
    .sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug));
}

const monthsBetween = (month: string, today: string) =>
  (Number(today.slice(0, 4)) - Number(month.slice(0, 4))) * 12 +
  Number(today.slice(5, 7)) -
  Number(month.slice(5, 7));
