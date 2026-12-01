import { useState } from 'react';

import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/inputClass';

/**
 * Number input that shows `value * scale` (e.g. 100 for percentages stored
 * as fractions), keeps raw text while typing, and commits a clamped value
 * on blur or Enter. `nullable` lets an empty field mean "not set".
 */
export function NumberField({
  label,
  value,
  onChange,
  scale = 1,
  min,
  max,
  integer = false,
  nullable = false,
  placeholder,
  className,
}: {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  scale?: number;
  min?: number;
  max?: number;
  integer?: boolean;
  nullable?: boolean;
  placeholder?: string;
  className?: string;
}) {
  const shown =
    value == null ? '' : String(Math.round(value * scale * 1000) / 1000);
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft == null) return;
    const text = draft.trim();
    setDraft(null);
    if (text === '') {
      if (nullable) onChange(null);
      return;
    }
    let n = Number(text.replace(',', '.'));
    if (!Number.isFinite(n)) return;
    if (integer) n = Math.round(n);
    if (min != null) n = Math.max(min, n);
    if (max != null) n = Math.min(max, n);
    onChange(n / scale);
  };
  return (
    <label className={cn('block space-y-1', className)}>
      <span className="block text-[12px] font-semibold text-ink-muted">
        {label}
      </span>
      <input
        inputMode="decimal"
        value={draft ?? shown}
        placeholder={placeholder}
        onFocus={() => setDraft(shown)}
        onChange={e => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={e => e.key === 'Enter' && commit()}
        className={cn(inputClass, 'h-8 text-[13px] tabular-nums')}
      />
    </label>
  );
}
