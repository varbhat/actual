import type { ReactNode } from 'react';

export function SettingRow({
  label,
  hint,
  children,
}: {
  label: ReactNode;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid items-center gap-x-6 gap-y-1 py-2 sm:grid-cols-[minmax(0,1fr)_260px]">
      <div>
        <div className="text-[14px] font-semibold">{label}</div>
        {hint && <div className="text-[13px] text-ink-muted">{hint}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}
