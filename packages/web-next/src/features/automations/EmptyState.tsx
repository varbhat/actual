import { Trans } from 'react-i18next';

import { Sparkles } from 'lucide-react';

import { getAutomationExamples } from './automationExamples';
import type { AutomationEntry } from './automationExamples';
import { getDisplayTemplateMeta } from './displayTemplateMeta';

export function EmptyState({
  onAdd,
}: {
  onAdd: (create: () => AutomationEntry) => void;
}) {
  return (
    <div className="space-y-3 p-6 text-center">
      <span className="mx-auto grid size-10 place-items-center rounded-full bg-primary-soft text-primary">
        <Sparkles className="size-5" />
      </span>
      <h3 className="text-[16px] font-bold">
        <Trans>No automations yet</Trans>
      </h3>
      <p className="mx-auto max-w-md text-[13px] text-ink-muted">
        <Trans>
          Budget automations keep this category funded with one click each
          month. Start with one of these.
        </Trans>
      </p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2 text-left">
        {getAutomationExamples().map(example => {
          const meta = getDisplayTemplateMeta(example.displayType);
          const Icon = meta.icon;
          return (
            <button
              key={example.displayType}
              type="button"
              aria-label={meta.label}
              onClick={() => onAdd(example.create)}
              className="space-y-1 rounded-lg border border-line bg-canvas p-3 hover:border-primary hover:bg-primary-soft/40"
            >
              <Icon className="size-4 text-primary" />
              <span className="block text-[13px] font-semibold">
                {meta.label}
              </span>
              <span className="block text-[12px] text-ink-muted">
                {meta.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
