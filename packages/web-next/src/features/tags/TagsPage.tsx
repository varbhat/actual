import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import {
  CirclePlus,
  Eye,
  EyeOff,
  ScanSearch,
  Search,
  Trash2,
} from 'lucide-react';

import { PageHeader } from '#components/shell/PageHeader';
import { Button } from '#components/ui/Button';
import { useSyncedPref } from '#lib/prefs';

import { TAG_COLORS, useTagActions, useTags } from './lib';
import { TagRow } from './TagRow';

/** Tags used in transaction notes (#tag), with colors and descriptions. */
export function TagsPage() {
  const { t } = useTranslation();
  const { data: tags = [] } = useTags();
  const actions = useTagActions();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const q = search.trim().toLowerCase();
  const [showHidden, setShowHidden] = useSyncedPref('show-hidden-tags');
  const visible = tags.filter(
    tag =>
      (showHidden === 'true' || !tag.hidden) &&
      (!q ||
        tag.tag.toLowerCase().includes(q) ||
        (tag.description ?? '').toLowerCase().includes(q)),
  );
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title={t('Tags')}
        subtitle={t(
          'Add #tags to transaction notes to group spending across categories.',
        )}
        actions={
          <>
            {selected.size > 0 && (
              <>
                <Button
                  icon={<EyeOff className="size-4" />}
                  onClick={() =>
                    actions.setHidden.mutate(
                      { ids: [...selected], hidden: true },
                      { onSuccess: () => setSelected(new Set()) },
                    )
                  }
                >
                  <Trans>Hide</Trans>
                </Button>
                <Button
                  icon={<Eye className="size-4" />}
                  onClick={() =>
                    actions.setHidden.mutate(
                      { ids: [...selected], hidden: false },
                      { onSuccess: () => setSelected(new Set()) },
                    )
                  }
                >
                  <Trans>Unhide</Trans>
                </Button>
              </>
            )}
            {selected.size > 0 && (
              <Button
                variant="danger"
                icon={<Trash2 className="size-4" />}
                onClick={() =>
                  actions.remove.mutate([...selected], {
                    onSuccess: () => setSelected(new Set()),
                  })
                }
              >
                {t('Delete {{count}}', { count: selected.size })}
              </Button>
            )}
            <Button
              icon={<ScanSearch className="size-4" />}
              onClick={() => actions.discover.mutate()}
            >
              <Trans>Find existing tags</Trans>
            </Button>
            <Button
              variant="primary"
              icon={<CirclePlus className="size-4" />}
              onClick={() =>
                actions.create.mutate({
                  tag: `tag${tags.length + 1}`,
                  color: TAG_COLORS[tags.length % TAG_COLORS.length],
                  description: '',
                })
              }
            >
              <Trans>Add tag</Trans>
            </Button>
          </>
        }
      />
      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-2 md:px-6">
        <label className="relative block w-full md:w-auto">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-faint" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('Filter tags…')}
            aria-label={t('Filter tags')}
            className="h-9 w-full rounded-lg md:h-8 md:w-72 border border-line-strong bg-canvas pr-3 pl-8 text-[13px] outline-none focus:border-primary"
          />
        </label>
        <label className="flex items-center gap-2 text-[13px]">
          <input
            type="checkbox"
            checked={showHidden === 'true'}
            onChange={e => setShowHidden(String(e.target.checked) as never)}
            className="size-4 accent-[var(--color-primary)]"
          />
          <Trans>Show hidden tags</Trans>
        </label>
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        <div className="hidden h-9 grid-cols-[40px_48px_1fr_2fr_88px] items-center md:grid gap-2 border-b border-line px-4 text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
          <div />
          <div className="text-center">
            <Trans>Color</Trans>
          </div>
          <div>
            <Trans>Tag</Trans>
          </div>
          <div>
            <Trans>Description</Trans>
          </div>
          <div className="text-center">
            <Trans>Visible</Trans>
          </div>
        </div>
        {visible.map(tag => (
          <TagRow
            key={tag.id}
            tag={tag}
            selected={selected.has(tag.id)}
            onToggle={() =>
              setSelected(prev => {
                const next = new Set(prev);
                if (next.has(tag.id)) next.delete(tag.id);
                else next.add(tag.id);
                return next;
              })
            }
          />
        ))}
        {visible.length === 0 && (
          <p className="py-16 text-center text-[13px] text-ink-muted">
            {t(
              'No tags yet. Use "Find existing tags" to collect tags from your notes.',
            )}
          </p>
        )}
      </div>
    </div>
  );
}
