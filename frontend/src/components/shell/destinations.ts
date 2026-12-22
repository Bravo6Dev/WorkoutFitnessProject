import { BookOpen } from 'lucide-react';

export const mainDestinations = [{ path: '/library', title: 'Library', icon: BookOpen }];

/** The section a URL belongs to, so a routine or a saved workout keeps its tab lit. */
export function currentSection(pathname: string) {
  return `/${pathname.split('/')[1] || 'library'}`;
}

/** "page" marks the exact page; "true" marks the section that contains it. */
export function ariaCurrent(path: string, pathname: string) {
  if (path !== currentSection(pathname)) return undefined;
  return path === (pathname.replace(/\/$/, '') || '/library') ? 'page' : 'true';
}
