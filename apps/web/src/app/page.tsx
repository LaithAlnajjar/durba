import type { Metadata } from 'next';
import Link from 'next/link';
import { LogoutButton } from '@/features/auth/logout-button';
import { Homepage } from '@/features/homepage/homepage';
import { SHARE_IMAGE } from '@/features/homepage/share';
import { Rain } from '@/features/landing/rain';
import { KeepOffline } from '@/shared/keep-offline';
import { Sign } from '@/shared/sign';
import { SiteHeader } from '@/shared/site-header';

const title = 'Durba: get good at hard things by coming back to them';
const description =
  'A quiet place to practise. Learn the patterns behind coding interviews until they stay lit, and keep a training log that remembers what you lifted last time. Try both without an account.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: {
    type: 'website',
    siteName: 'Durba',
    url: '/',
    title,
    description,
    images: [SHARE_IMAGE],
  },
  twitter: { card: 'summary_large_image', title, description, images: [SHARE_IMAGE] },
};

/** The home page for visitors. `proxy.ts` sends people who are signed in to their last room. */
export default function HomePage() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <KeepOffline />
      <SiteHeader room={null} signOut={<LogoutButton />} />
      <Homepage
        rain={
          <Rain>
            <Sign>Durba Prep</Sign>
            <h3>How much rain stays on the roofs?</h3>
            <p>
              A real interview question, rated hard. Walk in from both ends, one roof at a time, and
              always move the lower side.
            </p>
            <Link href="/prep" className="hp-more">
              Open Prep
            </Link>
          </Rain>
        }
      />
    </>
  );
}
