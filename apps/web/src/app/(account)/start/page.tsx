import { redirect } from 'next/navigation';

/** Setting up moved to the first visit of each room. Old links and bookmarks go to Prep. */
export default function StartPage() {
  redirect('/prep');
}
