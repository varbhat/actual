import { useTranslation } from 'react-i18next';

import { StickyNote } from 'lucide-react';

import { useNote } from '#lib/data';

/** Shown next to a group name when the group has notes; hover shows them. */
export function GroupNoteIcon({ groupId }: { groupId: string }) {
  const { t } = useTranslation();
  const { data: note } = useNote(groupId);
  if (!note) return null;
  return (
    <StickyNote
      role="img"
      aria-label={t('Group notes')}
      className="size-3.5 shrink-0 text-ink-faint"
    >
      <title>{note}</title>
    </StickyNote>
  );
}
