import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { ArrowDown, ArrowUp } from 'lucide-react';

import { cn } from '#components/ui/cn';

export type RegisterSort = {
  field:
    | 'date'
    | 'account'
    | 'payee'
    | 'category'
    | 'notes'
    | 'payment'
    | 'deposit';
  dir: 'asc' | 'desc';
} | null;

/** Clickable column header: click to sort, click again to flip. */
export function SortHeader({
  field,
  sort,
  onSort,
  children,
  className,
}: {
  field: NonNullable<RegisterSort>['field'];
  sort: RegisterSort;
  onSort: (s: RegisterSort) => void;
  children: ReactNode;
  className?: string;
}) {
  const { t } = useTranslation();
  const active = sort?.field === field;
  const Icon = active && sort?.dir === 'asc' ? ArrowUp : ArrowDown;
  return (
    <button
      type="button"
      onClick={() =>
        onSort({ field, dir: active && sort?.dir === 'desc' ? 'asc' : 'desc' })
      }
      aria-pressed={active}
      title={
        active
          ? sort?.dir === 'asc'
            ? t('Ascending')
            : t('Descending')
          : undefined
      }
      className={cn(
        'flex items-center gap-1 uppercase hover:text-ink',
        active && 'text-ink',
        className,
      )}
    >
      {children}
      {active && <Icon className="size-3" />}
    </button>
  );
}
