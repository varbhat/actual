import { useState } from 'react';

import { integerToCurrency } from '@actual-app/core/shared/util';

import { cn } from '#components/ui/cn';
import { MoneyInput } from '#components/ui/MoneyInput';
import { parseMoney } from '#lib/format';

/** Money in minor units (cents); accepts simple maths, commits on blur/Enter. */
export function CentsField({
  label,
  value,
  onChange,
  className,
}: {
  label: string;
  value: number;
  onChange: (cents: number) => void;
  className?: string;
}) {
  const shown = integerToCurrency(value);
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft == null) return;
    const cents = parseMoney(draft);
    setDraft(null);
    if (cents != null) onChange(Math.max(0, cents));
  };
  return (
    <label className={cn('block space-y-1', className)}>
      <span className="block text-[12px] font-semibold text-ink-muted">
        {label}
      </span>
      <MoneyInput
        value={draft ?? shown}
        onFocus={e => {
          setDraft(shown);
          e.currentTarget.select();
        }}
        onChange={e => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={e => e.key === 'Enter' && commit()}
        className="h-8 text-[13px]"
      />
    </label>
  );
}
