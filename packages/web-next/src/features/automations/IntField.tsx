import { useState } from 'react';

import { cn } from '#components/ui/cn';
import { Field } from '#components/ui/Field';
import { inputClass } from '#components/ui/inputClass';

/** Whole-number field (≥ min) that keeps the raw text while typing, like Actual's editors. */
export function IntField({
  label,
  value,
  min = 1,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  onChange: (value: number) => void;
}) {
  const [raw, setRaw] = useState<string | null>(null);
  return (
    <Field label={label}>
      <input
        type="number"
        min={min}
        step={1}
        value={raw ?? String(value)}
        onChange={e => {
          setRaw(e.target.value);
          const n = Math.trunc(Number(e.target.value));
          if (e.target.value.trim() !== '' && n >= min && n !== value) {
            onChange(n);
          }
        }}
        onBlur={() => {
          const n = Math.max(min, Math.trunc(Number(raw ?? value)) || min);
          setRaw(null);
          if (n !== value) onChange(n);
        }}
        className={cn(inputClass, 'tabular-nums')}
      />
    </Field>
  );
}
