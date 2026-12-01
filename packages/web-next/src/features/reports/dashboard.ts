import type {
  CustomReportEntity,
  DashboardPageEntity,
  DashboardWidgetEntity,
} from '@actual-app/core/types/models';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { send } from '#lib/backend';

import { earliestMonth } from './queries';

export type Widget = DashboardWidgetEntity;

export function useDashboardPages() {
  return useQuery({
    queryKey: ['dashboard_pages'],
    queryFn: async () =>
      ((await send('dashboard-get-pages')) as DashboardPageEntity[]).sort(
        (a, b) => a.sort_order - b.sort_order,
      ),
  });
}

export function useDashboardWidgets(pageId: string | undefined) {
  return useQuery({
    queryKey: ['dashboard', pageId],
    enabled: !!pageId,
    queryFn: async () =>
      (await send('dashboard-get-widgets', { pageId })) as Widget[],
  });
}

export function useWidget(id: string | undefined) {
  return useQuery({
    queryKey: ['dashboard', 'widget', id],
    enabled: !!id,
    queryFn: async () =>
      ((await send('dashboard-get-widgets', {})) as Widget[]).find(
        w => w.id === id,
      ) ?? null,
  });
}

export function useEarliestMonth() {
  return useQuery({
    queryKey: ['transactions', 'earliest-month'],
    queryFn: earliestMonth,
  });
}

export function useDashboardActions() {
  const queryClient = useQueryClient();
  const onSettled = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard_pages'] }),
    ]);
  return {
    createPage: useMutation({
      mutationFn: (name: string) =>
        send('dashboard-create', { name }) as Promise<string>,
      onSettled,
    }),
    renamePage: useMutation({
      mutationFn: (v: { id: string; name: string }) =>
        send('dashboard-rename', v),
      onSettled,
    }),
    deletePage: useMutation({
      mutationFn: (id: string) => send('dashboard-delete', id as never),
      onSettled,
    }),
    // Places a dashboard before `targetId`, or last when it is null.
    movePage: useMutation({
      mutationFn: (v: { id: string; targetId: string | null }) =>
        send('dashboard-move', v),
      onSettled,
    }),
    resetPage: useMutation({
      mutationFn: (id: string) => send('dashboard-reset', id as never),
      onSettled,
    }),
    addWidget: useMutation({
      mutationFn: (w: {
        type: Widget['type'];
        width: number;
        height: number;
        meta: unknown;
        dashboard_page_id: string;
      }) => send('dashboard-add-widget', w as never),
      onSettled,
    }),
    updateWidget: useMutation({
      mutationFn: (w: Partial<Widget> & { id: string }) =>
        send('dashboard-update-widget', w as never),
      onSettled,
    }),
    updateLayout: useMutation({
      mutationFn: (
        ws: Array<Pick<Widget, 'id' | 'x' | 'y' | 'width' | 'height'>>,
      ) => send('dashboard-update', ws as never),
      onSettled,
    }),
    removeWidget: useMutation({
      mutationFn: (id: string) => send('dashboard-remove-widget', id as never),
      onSettled,
    }),
    copyWidget: useMutation({
      mutationFn: (v: { id: string; targetDashboardPageId: string }) =>
        send('dashboard-copy-widget', v),
      onSettled,
    }),
    importDashboard: useMutation({
      mutationFn: (v: { filePath: string; dashboardPageId: string }) =>
        send('dashboard-import', v as never),
      onSettled,
    }),
  };
}

export function useCustomReports() {
  return useQuery({
    queryKey: ['custom_reports'],
    queryFn: async () => (await send('report/get')) as CustomReportEntity[],
  });
}
