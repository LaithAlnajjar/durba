import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-5 py-24">
      <h1 className="font-serif text-3xl font-semibold">This page doesn't exist</h1>
      <p className="mt-3 text-muted">The guide may have moved or not been written yet.</p>
      <Link href="/learn" className="mt-6 inline-block text-accent underline underline-offset-4">
        See all guides
      </Link>
    </main>
  );
}
