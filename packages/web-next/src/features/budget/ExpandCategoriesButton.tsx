import { useTranslation } from 'react-i18next';

import { ChevronsLeft, ChevronsRight } from 'lucide-react';

import { Tooltip } from '#components/ui/Tooltip';
import { useGlobalPrefs, useSaveGlobalPrefs } from '#lib/prefs';

/** Desktop's category column toggle: Expand → Fully Expand → Collapse. */
export function useCategoryExpandedState() {
  const prefs = useGlobalPrefs();
  return Number(prefs.categoryExpandedState ?? 0) || 0;
}

export function ExpandCategoriesButton() {
  const { t } = useTranslation();
  const state = useCategoryExpandedState();
  const save = useSaveGlobalPrefs();
  const label =
    state === 0 ? t('Expand') : state === 1 ? t('Fully Expand') : t('Collapse');
  return (
    <Tooltip label={label}>
      <button
        type="button"
        aria-label={label}

        onClick={() => save.mutate({ categoryExpandedState: (state + 1) % 3 })}
        className="rounded p-0.5 text-ink-muted hover:bg-surface hover:text-ink"
      >
        {state === 2 ? (
          <ChevronsLeft className="size-3.5" />
        ) : (
          <ChevronsRight className="size-3.5" />
        )}
      </button>
    </Tooltip>
  );
}
