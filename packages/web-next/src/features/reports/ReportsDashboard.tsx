import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useNavigate } from '@tanstack/react-router';
import { Check, LayoutGrid } from 'lucide-react';

import { Button } from '#components/ui/Button';

import { AddWidgetMenu } from './AddWidgetMenu';
import {
  useDashboardActions,
  useDashboardPages,
  useDashboardWidgets,
} from './dashboard';
import { DashboardGrid } from './DashboardGrid';
import { DashboardMenu } from './DashboardMenu';
import { DashboardTabs } from './DashboardTabs';

export function ReportsDashboard({ dashboardId }: { dashboardId: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: pages = [] } = useDashboardPages();
  const { data: widgets = [] } = useDashboardWidgets(dashboardId);
  const actions = useDashboardActions();
  const [editing, setEditing] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const focusRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (renaming) focusRef.current?.focus();
  }, [renaming]);
  const page = pages.find(p => p.id === dashboardId);
  const go = (id: string) =>
    void navigate({ to: '/reports/$dashboardId', params: { dashboardId: id } });

  return (
    <div className="flex h-full flex-col">
      <DashboardTabs activeId={dashboardId} onCreated={go} />
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto bg-band">
        <div className="mx-auto max-w-[1400px] px-6 py-5 max-md:pb-28">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            {renaming && page ? (
              <form
                onSubmit={e => {
                  e.preventDefault();
                  const name = new FormData(e.currentTarget).get(
                    'name',
                  ) as string;
                  if (name.trim()) {
                    actions.renamePage.mutate({
                      id: page.id,
                      name: name.trim(),
                    });
                  }
                  setRenaming(false);
                }}
              >
                <input
                  name="name"
                  ref={focusRef}
                  defaultValue={page.name}
                  onBlur={e => e.currentTarget.form?.requestSubmit()}
                  aria-label={t('Dashboard name')}
                  className="h-10 rounded-lg border border-primary bg-canvas px-2 text-2xl font-bold outline-none"
                />
              </form>
            ) : (
              <h1
                className="text-2xl font-bold"
                onDoubleClick={() => setRenaming(true)}
              >
                {page?.name ?? t('Reports')}
              </h1>
            )}
            <div className="ml-auto flex items-center gap-2">
              {page && (
                <AddWidgetMenu
                  pageId={page.id}
                  onNewCustomReport={() =>
                    void navigate({ to: '/reports/custom', search: {} })
                  }
                />
              )}
              <Button
                size="sm"
                variant={editing ? 'primary' : 'secondary'}
                icon={
                  editing ? (
                    <Check className="size-4" />
                  ) : (
                    <LayoutGrid className="size-4" />
                  )
                }
                onClick={() => setEditing(e => !e)}
              >
                {editing ? t('Finish editing dashboard') : t('Edit dashboard')}
              </Button>
              {page && (
                <DashboardMenu
                  page={page}
                  widgets={widgets}
                  onRename={() => setRenaming(true)}
                  onDeleted={go}
                />
              )}
            </div>
          </div>
          <DashboardGrid widgets={widgets} editing={editing} />
          {widgets.length === 0 && (
            <p className="py-20 text-center text-ink-muted">
              {t('This dashboard is empty. Use "Add widget" to add reports.')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
