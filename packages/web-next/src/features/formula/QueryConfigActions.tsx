import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Copy, Download } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { Popover } from '#components/ui/Popover';
import { TextArea } from '#components/ui/TextArea';
import { toast } from '#components/ui/Toast';
import { Tooltip } from '#components/ui/Tooltip';

import { exportQueryConfig, parseQueryConfig } from './queryConfigJson';
import type { QueryConfig } from './queryConfigJson';

const iconButton =
  'rounded p-1.5 text-ink-muted hover:bg-surface hover:text-ink';

/** Desktop's per-query "Export / Import query configuration" (JSON) buttons. */
export function QueryConfigActions({
  config,
  onImport,
}: {
  config: QueryConfig;
  onImport: (config: QueryConfig) => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const doImport = () => {
    const parsed = parseQueryConfig(text);
    if (!parsed) {
      toast(t('Invalid JSON. Please check your input.'), { tone: 'error' });
      return;
    }
    onImport(parsed);
    setText('');
    setOpen(false);
  };
  return (
    <>
      <Tooltip label={t('Export query configuration')}>
        <button
          type="button"

          aria-label={t('Export query configuration')}
          className={iconButton}
          onClick={() => {
            navigator.clipboard.writeText(exportQueryConfig(config)).then(
              () => toast(t('Query configuration copied to clipboard')),
              () => toast(t('Failed to copy to clipboard'), { tone: 'error' }),
            );
          }}
        >
          <Copy className="size-4" />
        </button>
      </Tooltip>
      <Popover
        opened={open}
        onChange={setOpen}
        position="bottom-end"
        width={400}
        target={
          <Tooltip label={t('Import query configuration')}>
            <button
              type="button"

              aria-label={t('Import query configuration')}
              className={iconButton}
              onClick={() => setOpen(o => !o)}
            >
              <Download className="size-4" />
            </button>
          </Tooltip>
        }
      >
        <div className="space-y-2">
          <h3 className="text-[14px] font-bold">
            <Trans>Import Query Configuration</Trans>
          </h3>
          <p className="text-[13px] text-ink-muted">
            <Trans>Paste the JSON configuration below:</Trans>
          </p>
          <TextArea
            aria-label={t('Query configuration JSON')}
            value={text}
            onChange={e => setText(e.target.value)}
            spellCheck={false}
            className="min-h-40 font-mono text-[12px]"
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setOpen(false)}
            >
              <Trans>Cancel</Trans>
            </Button>
            <Button size="sm" disabled={!text.trim()} onClick={doImport}>
              <Trans>Import</Trans>
            </Button>
          </div>
        </div>
      </Popover>
    </>
  );
}
