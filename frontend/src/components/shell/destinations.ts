import { BookOpen, Calendar, ChartNoAxesColumn, CircleUserRound, Dumbbell, ListChecks } from 'lucide-react';

export const mainDestinations = [
  { path: '/workout', title: 'Workout', icon: Dumbbell },
  { path: '/library', title: 'Library', icon: BookOpen },
  { path: '/routines', title: 'Routines', icon: ListChecks },
  { path: '/history', title: 'History', icon: Calendar },
  { path: '/stats', title: 'Stats', icon: ChartNoAxesColumn },
];

export const accountDestination = { path: '/account', title: 'Account', icon: CircleUserRound };

/** The section a URL belongs to, so a routine or a saved workout keeps its tab lit. */
export function currentSection(pathname: string) {
  return `/${pathname.split('/')[1] || 'workout'}`;
}

/** "page" marks the exact page; "true" marks the section that contains it. */
export function ariaCurrent(path: string, pathname: string) {
  if (path !== currentSection(pathname)) return undefined;
  return path === (pathname.replace(/\/$/, '') || '/workout') ? 'page' : 'true';
}
