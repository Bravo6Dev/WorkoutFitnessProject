import { useCallback, useEffect, useState } from 'react';

/**
 * After a failed submit, moves focus to the first invalid field, or to the error alert when no field is at fault.
 * Waits for `busy` to clear, because disabled fields cannot take focus.
 */
export function useErrorFocus(busy: boolean) {
  const [failed, setFailed] = useState<{ form: HTMLFormElement } | null>(null);

  useEffect(() => {
    if (!failed || busy) return;
    const invalid = failed.form.querySelector<HTMLElement>('[aria-invalid="true"]');
    const target = invalid ?? failed.form.querySelector<HTMLElement>('[role="alert"]');
    if (target) {
      if (!invalid) target.tabIndex = -1;
      target.focus();
    }
    setFailed(null);
  }, [failed, busy]);

  return useCallback((form: HTMLFormElement) => setFailed({ form }), []);
}
