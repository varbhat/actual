import { useTranslation } from 'react-i18next';

import { ListFilter } from 'lucide-react';

import { Tooltip } from '#components/ui/Tooltip';

/**
 * "Filter by this value" for a register cell: one small icon revealed on row
 * hover or keyboard focus (click = keep only this value, Alt/Option-click =
 * exclude it), so the cell's normal click (select / edit) is unchanged.
 */
export function CellFilterButton({
  name,
  onFilter,
}: {
  /** The value's display name, e.g. a payee "ABN". */
  name: string;
  onFilter: (exclude: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <Tooltip label={t('Filter by "{{name}}" (Alt-click to exclude)', { name })}>
      <button
        type="button"
        aria-label={t('Filter by {{name}}', { name })}
        onClick={e => {
          e.stopPropagation();
          onFilter(e.altKey);
        }}
        className="ml-auto shrink-0 rounded p-0.5 text-ink-faint opacity-0 group-hover/row:opacity-100 hover:bg-primary-soft hover:text-primary focus-visible:opacity-100"
      >
        <ListFilter className="size-3.5" />
      </button>
    </Tooltip>
  );
}
