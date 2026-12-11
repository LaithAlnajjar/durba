/** A first-person interview report that we read and summed up ourselves. No text is copied. */
export interface Report {
  company: string;
  url: string;
  /** The month of the interview as `2026-10`, or of the post if it doesn't say. */
  date: string;
  role: string;
  /** Asked for in this report. Only problems it names or describes beyond doubt. */
  asked: {
    /** A LeetCode slug, also when the problem isn't in our bank. */
    slug: string;
    /** How it differed from the problem on LeetCode. Missing if it was the same. */
    variant?: string;
  }[];
  /** True once you have looked at the source. */
  reviewed: boolean;
}

export interface Evidence {
  reports: Report[];
  /** In the order of the latest report. */
  companies: string[];
  /** The month of the latest report. */
  last: string;
}

/**
 * What the reports say about a problem, the latest first. Reports older than two years on `today`
 * no longer count, so a problem that companies stopped asking loses its reason to be listed.
 */
export function evidenceFor(
  slug: string,
  reports: readonly Report[],
  today: string,
): Evidence | undefined {
  const oldest = `${Number(today.slice(0, 4)) - 2}${today.slice(4, 7)}`;
  const about = reports
    .filter((r) => r.date >= oldest && r.asked.some((a) => a.slug === slug))
    .sort((a, b) => b.date.localeCompare(a.date));
  const [latest] = about;
  if (!latest) return undefined;
  return {
    reports: about,
    companies: [...new Set(about.map((r) => r.company))],
    last: latest.date,
  };
}
