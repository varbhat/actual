import { Trans, useTranslation } from 'react-i18next';

import {
  CirclePlus,
  Eye,
  EyeOff,
  Redo2,
  Rows3,
  Rows4,
  Undo2,
} from 'lucide-react';

import { Button } from '#components/ui/Button';
import { Segmented } from '#components/ui/Segmented';
import { redo, undo } from '#lib/undo';

import { AddCategoryPopover } from './AddCategoryPopover';
import { BudgetActionsMenu } from './BudgetActionsMenu';
import { MonthsToggle } from './MonthsToggle';

export function BudgetToolbar({
  month,
  showHidden,
  onShowHidden,
  showProgress,
  onShowProgress,
  monthsShown,
  monthsPossible,
}: {
  month: string;
  monthsShown: number;
  monthsPossible: number;
  showHidden: boolean;
  onShowHidden: (v: boolean) => void;
  showProgress: boolean;
  onShowProgress: (v: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex h-11 shrink-0 items-center gap-1 border-b border-line px-4">
      <AddCategoryPopover>
        <Button
          variant="ghost"
          size="sm"
          icon={<CirclePlus className="size-4" />}
        >
          <Trans>Category group</Trans>
        </Button>
      </AddCategoryPopover>
      <Button
        variant="ghost"
        size="sm"
        icon={<Undo2 className="size-4" />}
        onClick={() => void undo()}
        title={t('Undo (Ctrl+Z)')}
      >
        <Trans>Undo</Trans>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        icon={<Redo2 className="size-4" />}
        onClick={() => void redo()}
        title={t('Redo (Ctrl+Shift+Z)')}
      >
        <Trans>Redo</Trans>
      </Button>
      <BudgetActionsMenu month={month} />
      <div className="ml-auto flex items-center gap-1">
        <MonthsToggle value={monthsShown} possible={monthsPossible} />
        <Button
          variant="ghost"
          size="sm"
          icon={
            showHidden ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )
          }
          onClick={() => onShowHidden(!showHidden)}
        >
          {showHidden
            ? t('Hide hidden categories')
            : t('Show hidden categories')}
        </Button>
        <Segmented
          size="sm"
          label={t('Row density')}
          value={showProgress ? 'progress' : 'compact'}
          onChange={v => onShowProgress(v === 'progress')}
          options={[
            {
              value: 'progress',
              title: t('Show progress bars'),
              label: <Rows3 className="my-1 size-4" />,
            },
            {
              value: 'compact',
              title: t('Compact rows'),
              label: <Rows4 className="my-1 size-4" />,
            },
          ]}
        />
      </div>
    </div>
  );
}
