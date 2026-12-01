import { useEffect } from 'react';

import { useQueryClient } from '@tanstack/react-query';
// App-wide shortcuts: undo/redo, "g" navigation chords, privacy toggle.
import { useNavigate } from '@tanstack/react-router';

import { closeBudget } from '#lib/budget-file';
import { useSyncedPref } from '#lib/prefs';
import { redo, undo } from '#lib/undo';

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return (
    !!el && (/input|textarea|select/i.test(el.tagName) || el.isContentEditable)
  );
}

export function GlobalKeys() {
  const navigate = useNavigate();
  const [privacy, setPrivacy] = useSyncedPref('isPrivacyEnabled');
  const queryClient = useQueryClient();
  useEffect(() => {
    let chord: string | null = null;
    let chordTimer: ReturnType<typeof setTimeout> | undefined;
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'z' && !isTyping(e.target)) {
        e.preventDefault();
        void (e.shiftKey ? redo() : undo());
        return;
      }
      if (mod && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setPrivacy(privacy === 'true' ? 'false' : 'true');
        return;
      }
      if (mod && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        void closeBudget(queryClient).then(() => navigate({ to: '/budgets' }));
        return;
      }
      if (mod && e.key === ',') {
        e.preventDefault();
        void navigate({ to: '/settings' });
        return;
      }
      if (isTyping(e.target) || mod || e.altKey) return;
      if (chord === 'g') {
        chord = null;
        const to = {
          b: '/budget',
          r: '/reports',
          a: '/accounts',
          s: '/schedules',
          p: '/payees',
        }[e.key.toLowerCase()];
        if (to) {
          e.preventDefault();
          void navigate({ to });
        }
        return;
      }
      if (e.key === 'g') {
        chord = 'g';
        clearTimeout(chordTimer);
        chordTimer = setTimeout(() => (chord = null), 1000);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate, privacy, setPrivacy, queryClient]);
  return null;
}
