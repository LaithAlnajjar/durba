import {
  askedProblems,
  companies,
  companySlug,
  durbaUpdated,
  otherProblems,
  recentReports,
  reports,
  topics,
} from '@lt/content';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AskedProblems, type NamedProblem } from '@/features/companies/asked-problems';
import { PrepPlan } from '@/features/companies/prep-plan';
import { CompanyHouse } from '@/features/companies/town-bits';
import { getPlacedProblems, getProblems } from '@/features/problems/bank';
import { monthYear } from '@/shared/dates';

type Props = PageProps<'/companies/[company]'>;

export const dynamicParams = false;

export function generateStaticParams() {
  return companies.map(({ name }) => ({ company: companySlug(name) }));
}

const findCompany = (slug: string) => companies.find(({ name }) => companySlug(name) === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${findCompany((await params).company)?.name} interviews` };
}

export default async function CompanyPage({ params }: Props) {
  const company = findCompany((await params).company);
  if (!company) notFound();
  const { name, format } = company;
  const mine = recentReports(reports, durbaUpdated).filter((r) => r.company === name);
  const asked = askedProblems(mine, durbaUpdated);
  const askedSlugs = new Set(asked.map((p) => p.slug));
  const placed = getPlacedProblems();
  const topicsAsked = new Set(placed.filter((p) => askedSlugs.has(p.slug)).map((p) => p.topic));

  return (
    <main id="main" className="mx-auto max-w-[42.5rem] px-5 py-12 sm:py-16">
      <Link href="/companies" className="text-accent underline underline-offset-4">
        All companies
      </Link>
      <div className="company-head">
        <h1 className="text-5xl font-bold sm:text-6xl">{name}</h1>
        <CompanyHouse asked={[...askedSlugs]} />
      </div>
      <p className="mt-3 text-muted">
        {mine.length === 0 ? (
          <>
            We have no reports of problems it asked yet, so practise{' '}
            <Link href="/problems" className="text-accent underline underline-offset-4">
              the Core list
            </Link>{' '}
            for it.
          </>
        ) : (
          <>
            {asked.length === 1 ? '1 problem' : `${asked.length} problems`} in{' '}
            {mine.length === 1 ? '1 report' : `${mine.length} reports`} from the last two years,
            read up to {monthYear(durbaUpdated.slice(0, 7))}.
            {mine.length < 5 && ' That is too few to call a pattern, so treat them as examples.'}
          </>
        )}
      </p>

      <section className="mt-12">
        <h2 className="mb-4 text-3xl">What the interviews are like</h2>
        {format.length > 0 ? (
          <ul className="format-notes">
            {format.map(({ text, url, source, date }) => (
              <li key={text}>
                {text}
                <span>
                  <a
                    href={url}
                    className="underline underline-offset-2"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {source}
                  </a>
                  , {monthYear(date)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-lg">We haven’t found a source we trust for this yet.</p>
        )}
      </section>

      {asked.length > 0 && (
        <>
          <section className="mt-14">
            <h2 className="mb-4 text-3xl">What to practise next</h2>
            <PrepPlan
              asked={asked.map(({ slug, score, last, reports }) => ({
                slug,
                score,
                last,
                times: reports.length,
              }))}
              problems={placed.filter((p) => topicsAsked.has(p.topic))}
              topicNames={Object.fromEntries(topics.map((t) => [t.slug, t.title]))}
            />
          </section>
          <section className="mt-14">
            <h2 className="mb-4 text-3xl">What they asked</h2>
            <AskedProblems
              reports={mine}
              problems={Object.fromEntries(asked.map(({ slug }) => [slug, nameOf(slug)]))}
              today={durbaUpdated}
            />
          </section>
        </>
      )}
    </main>
  );
}

function nameOf(slug: string): NamedProblem {
  const known = getProblems().find((p) => p.slug === slug);
  const { title, difficulty } = known ?? otherProblems[slug] ?? { title: slug, difficulty: '' };
  return { title, difficulty, inBank: Boolean(known) };
}
