import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { TagEntity } from '@actual-app/core/types/models';
import { useNavigate } from '@tanstack/react-router';
import { Eye, EyeOff, ListFilter } from 'lucide-react';

import { cn } from '#components/ui/cn';
import { Popover } from '#components/ui/Popover';
import { Tooltip } from '#components/ui/Tooltip';
import { useIsNarrow } from '#lib/useIsNarrow';

import { TAG_COLORS, useTagActions } from './lib';

export function TagRow({
  tag,
  selected,
  onToggle,
}: {
  tag: TagEntity;
  selected: boolean;
  onToggle: () => void;
}) {
  const { t } = useTranslation();
  const actions = useTagActions();
  const navigate = useNavigate();
  const narrow = useIsNarrow();
  const [name, setName] = useState(tag.tag);
  const [description, setDescription] = useState(tag.description ?? '');
  const [colorOpen, setColorOpen] = useState(false);
  const input =
    'h-8 w-full rounded-md border border-transparent bg-transparent px-2 text-[13px] outline-none hover:border-line focus:border-primary focus:bg-canvas';
  return (
    <div
      role="row"
      className={cn(
        'grid items-center gap-2 border-b border-line',
        // Phones: name over description, so both stay readable at 390px.
        narrow
          ? 'grid-cols-[24px_32px_minmax(0,1fr)_auto] px-3 py-1.5'
          : 'h-12 grid-cols-[40px_48px_1fr_2fr_88px] px-4',
        selected && 'bg-row-selected',
        tag.hidden && 'opacity-60',
      )}
    >
      <input
        type="checkbox"
        aria-label={t('Select tag')}
        checked={selected}
        onChange={onToggle}
        className="mx-auto size-3.5 accent-[var(--color-primary)]"
      />
      <Popover
        opened={colorOpen}
        onChange={setColorOpen}
        width={196}
        target={
          <button
            type="button"
            aria-label={t('Change color')}
            onClick={() => setColorOpen(o => !o)}
            className="mx-auto size-6 rounded-full ring-2 ring-canvas ring-offset-1 ring-offset-line"
            style={{ background: tag.color ?? 'var(--color-primary)' }}
          />
        }
      >
        <div className="grid grid-cols-4 gap-2">
          {TAG_COLORS.map(c => (
            <button
              key={c}
              type="button"
              aria-label={c}
              onClick={() => {
                actions.update.mutate({ id: tag.id, color: c });
                setColorOpen(false);
              }}
              className="size-8 rounded-full"
              style={{ background: c }}
            />
          ))}
        </div>
      </Popover>
      <div className={narrow ? 'flex min-w-0 flex-col' : 'contents'}>
        <div className="flex items-center">
          <span className="text-ink-faint">#</span>
          <input
            aria-label={t('Tag name')}
            className={input}
            value={name}
            onChange={e => setName(e.target.value.replace(/\s/g, ''))}
            onBlur={() =>
              name &&
              name !== tag.tag &&
              actions.rename.mutate({ id: tag.id, tag: name })
            }
          />
        </div>
        <input
          aria-label={t('Description')}
          placeholder={t('Add a description')}
          className={input}
          value={description}
          onChange={e => setDescription(e.target.value)}
          onBlur={() =>
            description !== (tag.description ?? '') &&
            actions.update.mutate({ id: tag.id, description })
          }
        />
      </div>
      <div className="flex items-center justify-center gap-1">
        <button
          type="button"
          aria-label={tag.hidden ? t('Show tag') : t('Hide tag')}
          onClick={() =>
            actions.update.mutate({ id: tag.id, hidden: !tag.hidden })
          }
          className="rounded-md p-1.5 text-ink-muted hover:bg-surface-2"
        >
          {tag.hidden ? (
            <EyeOff className="size-4" />
          ) : (
            <Eye className="size-4" />
          )}
        </button>
        <Tooltip label={t('View transactions')}>
          <button
            type="button"
            aria-label={t('View transactions')}

            onClick={() =>
              void navigate({ to: '/accounts', search: { q: `#${tag.tag}` } })
            }
            className="rounded-md p-1.5 text-ink-muted hover:bg-surface-2"
          >
            <ListFilter className="size-4" />
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
