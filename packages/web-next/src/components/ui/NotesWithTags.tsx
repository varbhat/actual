import { Fragment } from 'react';
import type { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '#components/ui/cn';
import { ExternalLink } from '#components/ui/ExternalLink';
import { useTags } from '#features/tags/lib';
import { normalizeUrl, parseNotes } from '#lib/notesParser';

import { Tooltip } from './Tooltip';

/**
 * Transaction notes as desktop's NotesTagFormatter renders them: `#tags` are
 * pills in the tag's colour (Tags page) and filter the register when clicked;
 * URLs and Markdown links are links. Hidden tags are dimmed.
 */
export function NotesWithTags({
  notes,
  onTagClick,
  compact = false,
}: {
  notes: string;
  /** Receives the tag with its `#` (desktop's onNotesTagClick). */
  onTagClick?: (tag: string) => void;
  compact?: boolean;
}) {
  const { t } = useTranslation();
  const { data: tags = [] } = useTags();
  const segments = parseNotes(notes);
  return (
    <>
      {segments.map((segment, i) => {
        const next = segments[i + 1];
        const separator =
          !next || (next.type === 'text' && /^\s/.test(next.content))
            ? ''
            : ' ';
        if (segment.type === 'text') {
          return <Fragment key={i}>{segment.content}</Fragment>;
        }
        if (segment.type === 'link') {
          return (
            <Fragment key={i}>
              {segment.isFilePath ? (
                segment.displayText
              ) : (
                <ExternalLink
                  href={normalizeUrl(segment.url)}
                  onClick={(e: MouseEvent) => e.stopPropagation()}
                >
                  {segment.displayText}
                </ExternalLink>
              )}
              {separator}
            </Fragment>
          );
        }
        const tag = tags.find(x => x.tag === segment.tag);
        const custom = tag?.color ?? null;
        const pillClass = cn(
          'inline-flex max-w-full items-center rounded-full leading-tight whitespace-nowrap',
          compact ? 'px-1.5 py-0 text-[11px]' : 'px-2 py-0.5 text-[12px]',
          !custom && 'bg-primary-soft text-primary',
          !custom && onTagClick && 'hover:bg-primary-soft-hover',
          custom && (isLight(custom) ? 'text-black' : 'text-white'),
          tag?.hidden && 'opacity-50',
        );
        const style = custom ? { backgroundColor: custom } : undefined;
        return (
          <Fragment key={i}>
            {onTagClick ? (
              <Tooltip label={t('Filter by {{tag}}', { tag: segment.content })}>
                <button
                  type="button"
                  className={pillClass}
                  style={style}

                  onClick={e => {
                    e.stopPropagation();
                    onTagClick(segment.content);
                  }}
                >
                  {segment.content}
                </button>
              </Tooltip>
            ) : (
              <span className={pillClass} style={style}>
                {segment.content}
              </span>
            )}
            {separator}
          </Fragment>
        );
      })}
    </>
  );
}

/** W3C brightness check, as desktop's getTagCSSColors. */
function isLight(hex: string) {
  const r = parseInt(hex.substring(1, 3), 16);
  const g = parseInt(hex.substring(3, 5), 16);
  const b = parseInt(hex.substring(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 >= 125;
}
