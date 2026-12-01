import { useEffect, useRef } from 'react';

/**
 * Focuses the element once when it mounts. Replaces the `autoFocus` attribute
 * (disallowed by the repo's a11y lint) without refocusing on every render,
 * which an inline callback ref would do.
 */
export function useAutoFocus<T extends HTMLElement>(enabled = true) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (enabled) ref.current?.focus();
    // only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}
