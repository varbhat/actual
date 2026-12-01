import type { ReactElement } from 'react';

import type { Row } from './SectionRows';

export function GroupRows({
  name,
  total,
  rows,
  open,
  icon,
  onToggle,
  cells,
}: {
  name: string;
  total: number[];
  rows: Row[];
  open: boolean;
  icon: ReactElement;
  onToggle: () => void;
  cells: (v: number[], cls?: string) => ReactElement[];
}) {
  return (
    <>
      <tr className="border-b border-line bg-surface/60">
        <td className="sticky left-0 bg-surface px-3 py-1.5 pl-6">
          <button
            type="button"
            onClick={onToggle}
            className="flex items-center gap-1 font-semibold"
          >
            {icon}
            {name}
          </button>
        </td>
        {cells(total, 'font-semibold')}
      </tr>
      {open &&
        rows.map(r => (
          <tr key={r.id} className="border-b border-line hover:bg-surface/50">
            <td className="sticky left-0 bg-canvas px-3 py-1.5 pl-11">
              {r.name}
            </td>
            {cells(r.values)}
          </tr>
        ))}
    </>
  );
}
