import { Trans, useTranslation } from 'react-i18next';

import { MoreHorizontal } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { Menu, MenuDivider, MenuItem, MenuLabel } from '#components/ui/Menu';
import { toast } from '#components/ui/Toast';
import { useBudgetActions, useBudgetType } from '#lib/budget';

/** Month-wide budget actions (Actual's budget month menu). */
export function BudgetActionsMenu({ month }: { month: string }) {
  const { t } = useTranslation();
  const type = useBudgetType();
  const a = useBudgetActions();
  const run = (fn: () => Promise<unknown>, done: string) => () =>
    fn().then(res => {
      const message = (res as { message?: string } | undefined)?.message;
      toast(message ?? done, { tone: 'success' });
    });
  return (
    <Menu
      position="bottom-end"
      width={280}
      target={
        <Button
          variant="ghost"
          size="sm"
          icon={<MoreHorizontal className="size-4" />}
        >
          <Trans>Budget actions</Trans>
        </Button>
      }
    >
      <MenuLabel>
        <Trans>This month</Trans>
      </MenuLabel>
      <MenuItem
        onClick={run(
          () => a.copyPreviousMonth.mutateAsync({ month }),
          t("Copied last month's budget"),
        )}
      >
        {t("Copy last month's budget")}
      </MenuItem>
      <MenuItem
        onClick={run(
          () => a.setZero.mutateAsync({ month }),
          t('Budgets set to zero'),
        )}
      >
        <Trans>Set budgets to zero</Trans>
      </MenuItem>
      <MenuItem
        onClick={run(
          () => a.set3MonthAvg.mutateAsync({ month }),
          t('Budgets set to 3 month average'),
        )}
      >
        {t('Set budgets to 3 month average')}
      </MenuItem>
      <MenuItem
        onClick={run(
          () => a.set6MonthAvg.mutateAsync({ month }),
          t('Budgets set to 6 month average'),
        )}
      >
        {t('Set budgets to 6 month average')}
      </MenuItem>
      <MenuItem
        onClick={run(
          () => a.set12MonthAvg.mutateAsync({ month }),
          t('Budgets set to 12 month average'),
        )}
      >
        {t('Set budgets to 12 month average')}
      </MenuItem>
      <>
        <MenuDivider />
        <MenuLabel>
          <Trans>Templates</Trans>
        </MenuLabel>
        <MenuItem
          onClick={() =>
            void a.checkTemplates.mutateAsync().then(res => {
              const r = res as
                | { message?: string; pre?: string; type?: string }
                | undefined;
              toast(
                [r?.message, r?.pre].filter(Boolean).join('\n') ||
                  t('All templates are valid'),
                {
                  tone: r?.type === 'error' ? 'error' : 'success',
                  sticky: !!r?.pre,
                },
              );
            })
          }
        >
          <Trans>Check templates</Trans>
        </MenuItem>
        <MenuItem
          onClick={run(
            () => a.applyTemplates.mutateAsync({ month }),
            t('Templates applied'),
          )}
        >
          <Trans>Apply budget template</Trans>
        </MenuItem>
        <MenuItem
          onClick={run(
            () => a.overwriteTemplates.mutateAsync({ month }),
            t('Templates applied'),
          )}
        >
          <Trans>Overwrite with budget template</Trans>
        </MenuItem>
        {type === 'envelope' && (
          <MenuItem
            onClick={run(
              () => a.cleanupTemplates.mutateAsync({ month }),
              t('End of month cleanup done'),
            )}
          >
            <Trans>End of month cleanup</Trans>
          </MenuItem>
        )}
      </>
      {type === 'envelope' && (
        <>
          <MenuDivider />
          <MenuItem
            onClick={run(
              () => a.resetHold.mutateAsync({ month }),
              t("Next month's buffer reset"),
            )}
          >
            {t("Reset next month's buffer")}
          </MenuItem>
        </>
      )}
    </Menu>
  );
}
