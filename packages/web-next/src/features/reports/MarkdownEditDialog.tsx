import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { MarkdownWidget } from '@actual-app/core/types/models';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { TextArea } from '#components/ui/TextArea';

import { useDashboardActions } from './dashboard';
import type { Widget } from './dashboard';

export function MarkdownEditDialog({
  widget,
  onClose,
}: {
  widget: Widget | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const actions = useDashboardActions();
  const meta = widget?.type === 'markdown-card' ? widget.meta : null;
  const [content, setContent] = useState('');
  const [align, setAlign] =
    useState<NonNullable<MarkdownWidget['meta']['text_align']>>('left');
  useEffect(() => {
    if (meta) {
      setContent(meta.content);
      setAlign(meta.text_align ?? 'left');
    }
  }, [meta]);
  return (
    <Dialog
      opened={!!widget}
      onClose={onClose}
      title={t('Edit text')}
      size={560}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              if (widget) {
                actions.updateWidget.mutate({
                  id: widget.id,
                  meta: { content, text_align: align } as never,
                });
              }
              onClose();
            }}
          >
            <Trans>Save</Trans>
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-[13px]">
        <TextArea
          aria-label={t('Markdown')}
          rows={10}
          value={content}
          onChange={e => setContent(e.target.value)}
        />
        <label className="flex items-center gap-2">
          <Trans>Text position</Trans>
          <select
            value={align}
            onChange={e => setAlign(e.target.value as typeof align)}
            className="h-8 rounded-lg border border-line-strong bg-canvas px-2"
          >
            <option value="left">
              <Trans>Left</Trans>
            </option>
            <option value="center">
              <Trans>Center</Trans>
            </option>
            <option value="right">
              <Trans>Right</Trans>
            </option>
          </select>
        </label>
      </div>
    </Dialog>
  );
}
