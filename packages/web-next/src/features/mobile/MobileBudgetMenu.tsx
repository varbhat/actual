import { Trans, useTranslation } from 'react-i18next';

import {
  ChevronsDownUp,
  ChevronsUpDown,
  Eye,
  EyeOff,
  Redo2,
  StickyNote,
  Undo2,
} from 'lucide-react';

import { toast } from '#components/ui/Toast';
import { useBudgetActions, useBudgetType } from '#lib/budget';
import { useSyncedPref } from '#lib/prefs';
import { redo, undo } from '#lib/undo';

import { Sheet } from './Sheet';
import { SheetRow } from './SheetRow';

/**
 * YNAB's Plan ⋮ menu with Actual's month menu actions: undo/redo, display
 * toggles and every month-wide budget action desktop has.
 */
export function MobileBudgetMenu({
  opened,
  onClose,
  month,
  showProgress,
  onShowProgress,
  showHidden,
  onShowHidden,
  onEditNotes,
  allCollapsed,
  onToggleAll,
}: {
  opened: boolean;
  onClose: () => void;
  month: string;
  showProgress: boolean;
  onShowProgress: (v: boolean) => void;
  showHidden: boolean;
  onShowHidden: (v: boolean) => void;
  /** Month notes (`budget-<month>`), like desktop's month menu "Edit notes". */
  onEditNotes: () => void;
  allCollapsed: boolean;
  onToggleAll: () => void;
}) {
  const { t } = useTranslation();
  const type = useBudgetType();
  const a = useBudgetActions();
  const [privacy, setPrivacy] = useSyncedPref('isPrivacyEnabled');
  const run = (fn: () => Promise<unknown>, done: string) => () => {
    onClose();
    void fn().then(res =>
      toast((res as { message?: string } | undefined)?.message ?? done, {
        tone: 'success',
      }),
    );
  };
  const check = (on: boolean) => (
    <input
      type="checkbox"
      readOnly
      checked={on}
      className="pointer-events-none size-4 accent-[var(--color-primary)]"
    />
  );
  return (
    <Sheet opened={opened} onClose={onClose} title={t('Budget')}>
      <div className="space-y-1 pb-2">
        <SheetRow
          icon={<Undo2 className="size-5" />}
          onClick={() => {
            onClose();
            void undo();
          }}
        >
          <Trans>Undo</Trans>
        </SheetRow>
        <SheetRow
          icon={<Redo2 className="size-5" />}
          onClick={() => {
            onClose();
            void redo();
          }}
        >
          <Trans>Redo</Trans>
        </SheetRow>
        <div className="my-1 border-t border-line" />
        <SheetRow
          onClick={() => onShowProgress(!showProgress)}
          right={check(showProgress)}
        >
          <Trans>Progress bars</Trans>
        </SheetRow>
        <SheetRow
          onClick={() => onShowHidden(!showHidden)}
          right={check(showHidden)}
        >
          <Trans>Show hidden categories</Trans>
        </SheetRow>
        <SheetRow
          icon={
            allCollapsed ? (
              <ChevronsUpDown className="size-5" />
            ) : (
              <ChevronsDownUp className="size-5" />
            )
          }
          onClick={() => {
            onToggleAll();
            onClose();
          }}
        >
          {allCollapsed ? t('Expand all groups') : t('Collapse all groups')}
        </SheetRow>
        <SheetRow
          icon={
            privacy === 'true' ? (
              <Eye className="size-5" />
            ) : (
              <EyeOff className="size-5" />
            )
          }
          onClick={() => setPrivacy(privacy === 'true' ? 'false' : 'true')}
          right={check(privacy === 'true')}
        >
          <Trans>Hide amounts</Trans>
        </SheetRow>
        <div className="my-1 border-t border-line" />
        <div className="px-3 pt-1 pb-1 text-[12px] font-semibold tracking-wide text-ink-muted uppercase">
          <Trans>This month</Trans>
        </div>
        <SheetRow
          icon={<StickyNote className="size-5" />}
          onClick={() => {
            onClose();
            onEditNotes();
          }}
        >
          <Trans>Edit notes</Trans>
        </SheetRow>
        <SheetRow
          onClick={run(
            () => a.copyPreviousMonth.mutateAsync({ month }),
            t("Copied last month's budget"),
          )}
        >
          {t("Copy last month's budget")}
        </SheetRow>
        <SheetRow
          onClick={run(
            () => a.setZero.mutateAsync({ month }),
            t('Budgets set to zero'),
          )}
        >
          <Trans>Set budgets to zero</Trans>
        </SheetRow>
        <SheetRow
          onClick={run(
            () => a.set3MonthAvg.mutateAsync({ month }),
            t('Budgets set to 3 month average'),
          )}
        >
          {t('Set budgets to 3 month average')}
        </SheetRow>
        <SheetRow
          onClick={run(
            () => a.set6MonthAvg.mutateAsync({ month }),
            t('Budgets set to 6 month average'),
          )}
        >
          {t('Set budgets to 6 month average')}
        </SheetRow>
        <SheetRow
          onClick={run(
            () => a.set12MonthAvg.mutateAsync({ month }),
            t('Budgets set to 12 month average'),
          )}
        >
          <Trans>Set budgets to 12 month average</Trans>
        </SheetRow>
        <SheetRow
          onClick={run(
            () => a.applyTemplates.mutateAsync({ month }),
            t('Budget templates applied'),
          )}
        >
          <Trans>Apply budget template</Trans>
        </SheetRow>
        <SheetRow
          onClick={run(
            () => a.overwriteTemplates.mutateAsync({ month }),
            t('Budget templates applied'),
          )}
        >
          <Trans>Overwrite with budget template</Trans>
        </SheetRow>
        <SheetRow
          onClick={() => {
            onClose();
            void a.checkTemplates.mutateAsync().then(res => {
              const r = res as { message?: string; pre?: string } | undefined;
              toast(
                r?.pre
                  ? `${r.message ?? ''}\n${r.pre}`
                  : (r?.message ?? t('All templates are valid')),
                {
                  tone: r?.pre ? 'error' : 'success',
                },
              );
            });
          }}
        >
          <Trans>Check templates</Trans>
        </SheetRow>
        {type === 'envelope' && (
          <>
            <SheetRow
              onClick={run(
                () => a.cleanupTemplates.mutateAsync({ month }),
                t('End of month cleanup done'),
              )}
            >
              <Trans>End of month cleanup</Trans>
            </SheetRow>
            <SheetRow
              onClick={run(
                () => a.resetHold.mutateAsync({ month }),
                t("Reset next month's buffer"),
              )}
            >
              {t("Reset next month's buffer")}
            </SheetRow>
          </>
        )}
      </div>
    </Sheet>
  );
}
