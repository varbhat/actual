import type { ReactElement } from 'react';

import { ChevronDown, ChevronRight } from 'lucide-react';

import { cn } from '#components/ui/cn';

import { GroupRows } from './GroupRows';

export type Row = { id: string; name: string; values: number[] };

type Section = {
  id: string;
  name: string;
  groups: Array<{ id: string; name: string; rows: Row[]; total: number[] }>;
  total: number[];
};

export function SectionRows({
  section,
  collapsed,
  toggle,
  cells,
}: {
  section: Section;
  collapsed: Set<string>;
  toggle: (id: string) => void;
  cells: (v: number[], cls?: string) => ReactElement[];
}) {
  const open = !collapsed.has(section.id);
  const Icon = open ? ChevronDown : ChevronRight;
  return (
    <>
      <tr className="border-b border-line">
        <td className="sticky left-0 bg-canvas px-3 py-2">
          <button
            type="button"
            onClick={() => toggle(section.id)}
            className={cn(
              'flex items-center gap-1 font-bold',
              section.id === 'income' ? 'text-success' : 'text-danger',
            )}
          >
            <Icon className="size-4" />
            {section.name}
          </button>
        </td>
        {cells(section.total, 'font-semibold')}
      </tr>
      {open &&
        section.groups.map(g => {
          const gOpen = !collapsed.has(g.id);
          const GIcon = gOpen ? ChevronDown : ChevronRight;
          return (
            <GroupRows
              key={g.id}
              name={g.name}
              total={g.total}
              rows={g.rows}
              open={gOpen}
              icon={<GIcon className="size-3.5" />}
              onToggle={() => toggle(g.id)}
              cells={cells}
            />
          );
        })}
    </>
  );
}
