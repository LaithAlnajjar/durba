import { permanentRedirect } from 'next/navigation';

/** The old home page for visitors. The homepage lives at `/` now. */
export default function WelcomePage() {
  permanentRedirect('/');
}
