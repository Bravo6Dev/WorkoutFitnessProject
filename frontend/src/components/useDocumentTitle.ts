import { useEffect } from 'react';
import { shortProductName } from '../product';

/** Names the tab after the current screen. Pass nothing to leave the title to a child. */
export function useDocumentTitle(title: string | undefined) {
  useEffect(() => {
    if (title !== undefined) document.title = `${title} · ${shortProductName}`;
  }, [title]);
}
