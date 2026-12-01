import { useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { FileUp, FlaskConical, Plus, RefreshCw } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { send } from '#lib/backend';
import { budgetFileKeys } from '#lib/budget-file';
import { downloadBudgetFile, loadBudgetFile } from '#lib/budgetOpen';
import { withLoading } from '#lib/loading';
import { serverKeys, useServerUrl, useServerUser } from '#lib/server';

import { BudgetFileCard } from './BudgetFileCard';
import { DeleteFileDialog } from './DeleteFileDialog';
import { DuplicateFileDialog } from './DuplicateFileDialog';
import { useBudgetFiles } from './files';
import type { BudgetFile } from './files';
import { ImportBudgetDialog } from './ImportBudgetDialog';
import { ManagerShell } from './ManagerShell';
import { NameDialog } from './NameDialog';

export function BudgetFilesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: files = [], isPending, refetch, isFetching } = useBudgetFiles();
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [duplicating, setDuplicating] = useState<BudgetFile | null>(null);
  const opened = () => {
    queryClient.clear();
    void navigate({ to: '/' });
  };
  const { data: serverUrl } = useServerUrl();
  const { data: user } = useServerUser(!!serverUrl);
  const offline = !!serverUrl && (!user || user.offline);
  const multiuser = user?.loginMethod === 'openid';
  const [deleting, setDeleting] = useState<BudgetFile | null>(null);
  const opening = useRef(false);
  const open = async (f: BudgetFile) => {
    // Never open twice from a double click while loading or downloading.
    if (opening.current) return;
    opening.current = true;
    try {
      if (f.id) {
        if (await loadBudgetFile(f.id)) opened();
      } else if (f.cloudFileId) {
        await downloadBudgetFile(f.cloudFileId, { onOpened: opened });
      }
    } finally {
      opening.current = false;
      void refresh();
    }
  };
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: budgetFileKeys.list });
  const refreshAll = () => {
    void queryClient.invalidateQueries({ queryKey: serverKeys.user });
    void refetch();
  };
  const demo = async () => {
    await withLoading(t('Loading...'), () => send('create-demo-budget'));
    opened();
  };
  return (
    <ManagerShell wide>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">
          <Trans>Files</Trans>
        </h1>
        <Button
          size="sm"
          variant="ghost"
          icon={
            <RefreshCw
              className={isFetching ? 'size-4 animate-spin' : 'size-4'}
            />
          }
          disabled={offline}
          title={offline ? t('Server offline') : undefined}
          onClick={refreshAll}
        >
          <Trans>Refresh</Trans>
        </Button>
        <div className="ml-auto flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            icon={<FileUp className="size-4" />}
            onClick={() => setImporting(true)}
          >
            <Trans>Import file</Trans>
          </Button>
          <Button
            size="sm"
            variant="primary"
            icon={<Plus className="size-4" />}
            onClick={() => setCreating(true)}
          >
            <Trans>Create new file</Trans>
          </Button>
        </div>
      </div>
      {isPending ? (
        <p className="text-ink-muted">
          <Trans>Loading…</Trans>
        </p>
      ) : files.length === 0 ? (
        <div className="rounded-2xl bg-canvas p-10 text-center shadow-[0_0_0_1px_var(--color-line)]">
          <h2 className="text-2xl font-bold">{t("Let's get started!")}</h2>
          <p className="mx-auto mt-2 max-w-md text-ink-muted">
            {t(
              'Start a fresh budget, import one from YNAB or another Actual install, or explore with a demo budget.',
            )}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button variant="primary" onClick={() => setCreating(true)}>
              <Trans>Start fresh</Trans>
            </Button>
            <Button variant="secondary" onClick={() => setImporting(true)}>
              <Trans>Import my budget</Trans>
            </Button>
            <Button
              variant="secondary"
              icon={<FlaskConical className="size-4" />}
              onClick={() => void demo()}
            >
              <Trans>View demo</Trans>
            </Button>
          </div>
        </div>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-5">
          {files.map(f => (
            <li key={f.id ?? f.cloudFileId}>
              <BudgetFileCard
                file={f}
                multiuser={multiuser}
                currentUserId={user?.userId}
                onOpen={() => void open(f)}
                onDelete={() => setDeleting(f)}
                onDuplicate={f.id ? () => setDuplicating(f) : undefined}
              />
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => void demo()}
              className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line-strong text-ink-muted transition hover:border-primary hover:text-primary"
            >
              <FlaskConical className="size-6" />
              <span className="font-semibold">
                <Trans>Try the demo budget</Trans>
              </span>
            </button>
          </li>
        </ul>
      )}
      <NameDialog
        opened={creating}
        title={t('Create new file')}
        initial={t('My budget')}
        submitLabel={t('Create')}
        onClose={() => setCreating(false)}
        onSubmit={async name => {
          const v = (await send('validate-budget-name', { name })) as {
            valid: boolean;
            message?: string;
          };
          if (!v.valid) return v.message ?? t('Invalid name');
          const r = (await withLoading(t('Loading...'), () =>
            send('create-budget', { budgetName: name }),
          )) as { error?: string };
          if (r?.error) return r.error;
          opened();
        }}
      />
      {duplicating?.id && (
        <DuplicateFileDialog
          file={{ ...duplicating, id: duplicating.id }}
          onClose={() => setDuplicating(null)}
          onDuplicated={() => void refresh()}
        />
      )}
      {deleting && (
        <DeleteFileDialog
          file={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={() => void refresh()}
        />
      )}
      <ImportBudgetDialog
        opened={importing}
        onClose={() => setImporting(false)}
        onImported={opened}
      />
    </ManagerShell>
  );
}
