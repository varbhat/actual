import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/inputClass';

export function SelectBox<V extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: V;
  options: ReadonlyArray<readonly [V, string]>;
  onChange: (value: V) => void;
  className?: string;
}) {
  return (
    <label className={cn('block space-y-1', className)}>
      <span className="block text-[12px] font-semibold text-ink-muted">
        {label}
      </span>
      <select
        value={value}
        onChange={e => onChange(e.target.value as V)}
        className={cn(inputClass, 'h-8 pr-7 text-[13px]')}
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
