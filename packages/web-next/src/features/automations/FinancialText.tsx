import type { ReactNode } from 'react';

/** Tabular figures for money inside sentences (desktop's FinancialText). */
export function FinancialText({ children }: { children: ReactNode }) {
  return (
    <span className="privacy-blur font-semibold tabular-nums">{children}</span>
  );
}
