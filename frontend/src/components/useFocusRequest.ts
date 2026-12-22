import { useCallback, useEffect, useState } from 'react';

/** Moves focus once the screen has re-rendered, to an element marked with `data-focus`. */
export function useFocusRequest() {
  const [request, setRequest] = useState<{ target: string } | null>(null);

  useEffect(() => {
    if (!request) return;
    const element = request.target === 'invalid'
      ? document.querySelector<HTMLElement>('[aria-invalid="true"]') ?? document.querySelector<HTMLElement>('[data-focus="invalid"]')
      : document.querySelector<HTMLElement>(`[data-focus="${request.target}"]`);
    element?.focus({ preventScroll: true });
    // `focus` alone ignores the room reserved around the element.
    element?.scrollIntoView({ block: 'nearest' });
    setRequest(null);
  }, [request]);

  return useCallback((target: string) => setRequest({ target }), []);
}
