// Report pages edit a copy of their widget's meta; "Save widget" writes it back.
import { useEffect, useState } from 'react';

import { useDashboardActions, useWidget } from './dashboard';
import type { Widget } from './dashboard';

export function useWidgetState<M extends object>(
  widgetId: string | undefined,
  fallback: M,
) {
  const { data: widget } = useWidget(widgetId);
  const actions = useDashboardActions();
  const [meta, setMeta] = useState<M>(fallback);
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    if (widget) {
      setMeta({ ...fallback, ...((widget.meta ?? {}) as M) });
      setDirty(false);
    }
    // fallback is a fresh literal each render; only reset when the widget changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [widget]);
  const update = (patch: Partial<M>) => {
    setMeta(m => ({ ...m, ...patch }));
    setDirty(true);
  };
  const save = widget
    ? () => {
        actions.updateWidget.mutate({
          id: widget.id,
          meta: meta as Widget['meta'],
        } as never);
        setDirty(false);
      }
    : undefined;
  return { meta, update, save, dirty, widget };
}
