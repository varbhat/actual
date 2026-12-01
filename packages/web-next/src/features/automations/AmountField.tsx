import { useState } from 'react';

import {
  amountToInteger,
  integerToAmount,
  integerToCurrency,
} from '@actual-app/core/shared/util';

import { Field } from '#components/ui/Field';
import { MoneyInput } from '#components/ui/MoneyInput';
import { parseMoney } from '#lib/format';

/** Template amounts are decimal "amount" units; edits commit on blur/Enter. */
export function AmountField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: number;
  onChange: (amount: number) => void;
  hint?: string;
}) {
  const shown = integerToCurrency(amountToInteger(value));
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft == null) return;
    const cents = parseMoney(draft);
    if (cents != null) onChange(integerToAmount(cents));
    setDraft(null);
  };
  return (
    <Field label={label} hint={hint}>
      <MoneyInput
        value={draft ?? shown}
        onFocus={e => {
          setDraft(shown);
          e.currentTarget.select();
        }}
        onChange={e => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={e => e.key === 'Enter' && commit()}
      />
    </Field>
  );
}
