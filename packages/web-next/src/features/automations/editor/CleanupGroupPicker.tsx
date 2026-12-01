import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '#components/ui/cn';
import { inputClass } from '#components/ui/inputClass';
import type { CleanupGroup } from '#features/automations/useCleanupGroups';
import { useAutoFocus } from '#lib/useAutoFocus';

/** Pick an existing cleanup pool or create one from the typed name. */
export function CleanupGroupPicker({
  groups,
  onSelect,
  onCreate,
}: {
  groups: CleanupGroup[];
  onSelect: (groupId: string) => void;
  onCreate: (name: string) => Promise<string>;
}) {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const ref = useAutoFocus<HTMLInputElement>();
  const trimmed = text.trim();
  const matches = groups.filter(g =>
    g.name.toLowerCase().includes(trimmed.toLowerCase()),
  );
  const exact = groups.some(
    g => g.name.toLowerCase() === trimmed.toLowerCase(),
  );
  return (
    <div className="space-y-1">
      <input
        ref={ref}
        aria-label={t('Pick or create a pool')}
        placeholder={t('Type to search or create…')}
        value={text}
        onChange={e => setText(e.target.value)}
        className={inputClass}
      />
      <ul className="max-h-48 overflow-y-auto rounded-lg border border-line">
        {matches.map(g => (
          <li key={g.id}>
            <button
              type="button"
              onClick={() => onSelect(g.id)}
              className="w-full px-3 py-1.5 text-left text-[13px] hover:bg-primary-soft"
            >
              {g.name}
            </button>
          </li>
        ))}
        {trimmed && !exact && (
          <li>
            <button
              type="button"
              onClick={async () => onSelect(await onCreate(trimmed))}
              className={cn(
                'w-full px-3 py-1.5 text-left text-[13px] font-semibold text-primary hover:bg-primary-soft',
              )}
            >
              + {t('Create "{{name}}"', { name: trimmed })}
            </button>
          </li>
        )}
        {!matches.length && !trimmed && (
          <li className="px-3 py-1.5 text-[13px] text-ink-muted">
            {t('No pools yet. Type a name to create one.')}
          </li>
        )}
      </ul>
    </div>
  );
}
