import { useState } from 'react';
import { Trans } from 'react-i18next';

// Recurring date value of a rule condition (from a schedule), edited with the
// schedule recurrence editor like desktop's RecurringSchedulePicker.
import type { RecurConfig } from '@actual-app/core/types/models';
import { CalendarSync } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/inputClass';
import { Popover } from '#components/ui/Popover';
import { RecurrenceEditor } from '#features/schedules/RecurrenceEditor';
import { UpcomingDates } from '#features/schedules/UpcomingDates';
import { useFormatDate } from '#lib/useFormatDate';

import { recurringText } from './recurringText';

export function RecurringValueInput({
  value,
  onChange,
}: {
  value: RecurConfig;
  onChange: (v: RecurConfig) => void;
}) {
  const formatDate = useFormatDate();
  const [opened, setOpened] = useState(false);
  const [draft, setDraft] = useState(value);
  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      width={420}
      position="bottom-start"
      target={
        <button
          type="button"
          className={cn(
            inputClass,
            'flex h-8 w-full items-center gap-1.5 px-2 text-left text-[13px]',
          )}
          onClick={() => {
            setDraft(value);
            setOpened(o => !o);
          }}
        >
          <CalendarSync className="size-3.5 shrink-0 text-ink-muted" />
          <span className="truncate">{recurringText(value, formatDate)}</span>
        </button>
      }
    >
      <div className="space-y-3">
        <RecurrenceEditor value={draft} onChange={setDraft} />
        <UpcomingDates config={draft} />
        <div className="flex justify-end gap-2">
          <Button onClick={() => setOpened(false)}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onChange(draft);
              setOpened(false);
            }}
          >
            <Trans>Apply</Trans>
          </Button>
        </div>
      </div>
    </Popover>
  );
}
