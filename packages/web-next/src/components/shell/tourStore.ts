import { useSyncExternalStore } from 'react';

let step: number | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach(s => s());

export function startTour() {
  step = 0;
  emit();
}
export function setTourStep(n: number | null) {
  step = n;
  emit();
}
export function useTourStep() {
  return useSyncExternalStore(
    cb => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => step,
  );
}
