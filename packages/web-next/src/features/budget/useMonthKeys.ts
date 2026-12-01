import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

// Budget page shortcuts from Actual: ← / → change month, 0 jumps to today,
// Shift+T overwrites the month's budget with templates.
import * as monthUtils from '@actual-app/core/shared/months';
import { useNavigate } from '@tanstack/react-router';

import { toast } from '#components/ui/Toast';
import { useBudgetActions } from '#lib/budget';

export function useMonthKeys(month: string) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { overwriteTemplates } = useBudgetActions();
  const overwrite = overwriteTemplates.mutate;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (el &&
          (/input|textarea|select/i.test(el.tagName) || el.isContentEditable))
      ) {
        return;
      }
      if (document.querySelector('[role=dialog], [data-position]')) return; // a popover or dialog is open
      if (e.shiftKey && (e.key === 'T' || e.key === 't')) {
        e.preventDefault();
        overwrite({ month });
        toast(t('Overwrote budget with templates'), { tone: 'success' });
        return;
      }
      const to =
        e.key === 'ArrowLeft'
          ? monthUtils.subMonths(month, 1)
          : e.key === 'ArrowRight'
            ? monthUtils.addMonths(month, 1)
            : e.key === '0'
              ? monthUtils.currentMonth()
              : null;
      if (!to) return;
      e.preventDefault();
      void navigate({ to: '/budget/$month', params: { month: to } });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [month, navigate, overwrite, t]);
}
