import { useTranslation } from 'react-i18next';

import { cn } from '#components/ui/cn';
import { Tooltip } from '#components/ui/Tooltip';

import { displayTemplateTypes } from './constants';
import type { DisplayTemplateType } from './constants';
import { getDisplayTemplateMeta } from './displayTemplateMeta';
import { NON_CONTRIBUTION_TYPES } from './useAutomationsEditor';

export function TypePicker({
  active,
  disabledTypes,
  onPick,
}: {
  active: DisplayTemplateType;
  disabledTypes: ReadonlySet<DisplayTemplateType>;
  onPick: (type: DisplayTemplateType) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-2">
      {displayTemplateTypes
        .filter(id => !NON_CONTRIBUTION_TYPES.has(id))
        .map(id => {
          const meta = getDisplayTemplateMeta(id);
          const Icon = meta.icon;
          const isActive = id === active;
          const disabled = !isActive && disabledTypes.has(id);
          return (
            <Tooltip
              label={
                disabled
                  ? t('Only one of this type allowed per category')
                  : meta.description
              }
            >
              <button
                aria-label={
                  disabled
                    ? t('Only one of this type allowed per category')
                    : meta.description
                }
                key={id}
                type="button"
                aria-pressed={isActive}
                disabled={disabled}

                onClick={() => onPick(id)}
                className={cn(
                  'flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-[13px] font-semibold disabled:cursor-not-allowed disabled:opacity-40',
                  isActive
                    ? 'border-primary bg-primary-soft text-primary'
                    : 'border-line bg-canvas hover:border-line-strong',
                )}
              >
                <Icon className="size-4 shrink-0" />
                {meta.label}
              </button>
            </Tooltip>
          );
        })}
    </div>
  );
}
