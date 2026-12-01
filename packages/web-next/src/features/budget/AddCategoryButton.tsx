import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { CirclePlus } from 'lucide-react';

import { cn } from '#components/ui/cn';
import { Tooltip } from '#components/ui/Tooltip';

/**
 * YNAB's group-header "⊕ Add category": the ⊕ is always visible, the label
 * appears on row hover or keyboard focus. Lives inside a `group/row` element.
 */
export const AddCategoryButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function AddCategoryButton({ className, ...rest }, ref) {
  const { t } = useTranslation();
  return (
    <Tooltip label={t('Add category')}>
      <button
        ref={ref}
        type="button"
        aria-label={t('Add category')}

        className={cn(
          'group/add ml-1 inline-flex h-6 items-center gap-1 rounded-full px-1 text-[12px] font-semibold text-primary transition-colors',
          'hover:bg-primary-soft focus-visible:bg-primary-soft group-hover/row:bg-primary-soft group-hover/row:px-2',
          className,
        )}
        {...rest}
      >
        <CirclePlus className="size-4" />
        <span className="hidden group-hover/row:inline group-focus-visible/add:inline">
          <Trans>Add category</Trans>
        </span>
      </button>
    </Tooltip>
  );
});
