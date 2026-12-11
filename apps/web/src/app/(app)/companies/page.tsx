import { companies, companySlug, durbaUpdated, recentReports, reports } from '@lt/content';
import type { Metadata } from 'next';
import { CompanyList } from '@/features/companies/company-list';
import { monthYear } from '@/shared/dates';
import { PageSwitch } from '@/shared/page-switch';

export const metadata: Metadata = { title: 'Companies' };

export default function CompaniesPage() {
  const recent = recentReports(reports, durbaUpdated);
  const listed = companies
    .flatMap(({ name }) => {
      const mine = recent.filter((r) => r.company === name);
      const last = mine
        .map((r) => r.date)
        .toSorted()
        .at(-1);
      if (!last) return [];
      return {
        name,
        href: `/companies/${companySlug(name)}`,
        reports: mine.length,
        problems: [...new Set(mine.flatMap((r) => r.asked.map((a) => a.slug)))],
        last: monthYear(last),
      };
    })
    .toSorted((a, b) => b.reports - a.reports || a.name.localeCompare(b.name));
  return (
    <main id="main" className="mx-auto max-w-4xl px-5 py-14 sm:py-20">
      <h1 className="text-6xl font-bold">Problems</h1>
      <PageSwitch of="problems" here="/companies" />
      <p className="mt-6 mb-8 max-w-[42.5rem] text-lg text-muted">
        What candidates wrote that they were asked in the last two years. Every problem links to the
        reports behind it, so you can judge them yourself.
      </p>
      <CompanyList companies={listed} />
    </main>
  );
}
