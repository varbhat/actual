import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { CleanupTemplate } from '@actual-app/core/types/models/cleanup-templates';
import type { Template } from '@actual-app/core/types/models/templates';
import { useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { ExternalLink } from '#components/ui/ExternalLink';
import { TextArea } from '#components/ui/TextArea';
import { send } from '#lib/backend';
import { useCategories, useNote } from '#lib/data';

import { cleanupToNotes } from './cleanupModel';
import { useCleanupGroups } from './useCleanupGroups';

/**
 * Actual's "Un-migrate to text notes": renders the automations back to
 * #template lines, merges them into the category notes for review, then hands
 * the category back to the notes parser.
 */
export function UnmigrateDialog({
  categoryId,
  templates,
  cleanup,
  onClose,
}: {
  categoryId: string;
  templates: Template[];
  cleanup: CleanupTemplate[];
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: cats } = useCategories();
  const { data: existing = '', isPending: notesLoading } = useNote(categoryId);
  const { groups } = useCleanupGroups();
  const [notes, setNotes] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const category = cats?.list.find(c => c.id === categoryId);
  useEffect(() => {
    if (!cats || notesLoading || notes !== null) return;
    let alive = true;
    // Percentage templates store income category ids; notes address them by name.
    const idToName = new Map(cats.list.map(c => [c.id, c.name]));
    const sanitized = templates.map(x =>
      x.type === 'percentage' && idToName.get(x.category)
        ? { ...x, category: idToName.get(x.category)! }
        : x,
    );
    void (async () => {
      let rendered = '';
      try {
        rendered = await send('budget/render-note-templates', sanitized);
      } catch {
        rendered = '';
      }
      const cleanupText = cleanupToNotes(
        cleanup,
        id => groups.find(g => g.id === id)?.name ?? null,
      );
      const combined = [rendered, cleanupText].filter(Boolean).join('\n');
      const base = existing.trimEnd();
      const have = new Set(
        base
          .split('\n')
          .map(l => l.trim())
          .filter(Boolean),
      );
      const fresh = combined
        .split('\n')
        .map(l => l.trimEnd())
        .filter(l => l && !have.has(l.trim()));
      if (!alive) return;
      setNotes(
        fresh.length
          ? `${base}${base ? (base.endsWith('\n') ? '\n' : '\n\n') : ''}${t('Export from automations UI:')}\n${fresh.join('\n')}`
          : base,
      );
    })();
    return () => {
      alive = false;
    };
  }, [cats, notesLoading, notes, templates, cleanup, groups, existing, t]);
  const save = async () => {
    setSaving(true);
    try {
      await send('notes-save-undoable', { id: categoryId, note: notes ?? '' });
      await send('budget/set-category-automations', {
        categoriesWithTemplates: [
          { id: categoryId, templates: [], cleanup: [] },
        ],
        source: 'notes',
      });
      await send('budget/store-note-templates');
      await send('budget/store-note-cleanups');
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
      await queryClient.invalidateQueries({ queryKey: ['notes'] });
      onClose();
    } finally {
      setSaving(false);
    }
  };
  return (
    <Dialog
      opened
      onClose={onClose}
      size={640}
      title={t('Un-migrate automations: {{category}}', {
        category: category?.name ?? '',
      })}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            disabled={notes === null || saving}
            onClick={() => void save()}
          >
            <Trans>Save notes & un-migrate</Trans>
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-[13px]">
        <p>
          <Trans>
            If the automation UI isn't working for you, you can temporarily
            switch back to notes-based automations. Please let us know your
            feedback about what's not working on the{' '}
            <ExternalLink
              href="https://github.com/actualbudget/actual/issues/"
              className="font-semibold text-primary"
            >
              feedback issue
            </ExternalLink>
            .
          </Trans>
        </p>
        <p>
          <Trans>
            We have merged your existing automations with the notes for this
            category. Please review and edit as needed.
          </Trans>
        </p>
        <TextArea
          aria-label={t('Category notes')}
          rows={10}
          value={notes ?? ''}
          disabled={notes === null}
          onChange={e => setNotes(e.target.value)}
          className="font-mono text-[12px]"
        />
      </div>
    </Dialog>
  );
}
