import { useEffect, useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// "Import transactions" (YNAB's File Import, Actual's import options):
// QIF / OFX / QFX / CAMT are mapped automatically, CSV gets column mapping.
import type { AccountEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { cn } from '#components/ui/cn';
import { DateInput } from '#components/ui/DateInput';
import { Dialog } from '#components/ui/Dialog';
import { FileDrop } from '#components/ui/FileDrop';
import { inputClass } from '#components/ui/inputClass';
import { toast } from '#components/ui/Toast';
import { send } from '#lib/backend';
import { useCategories } from '#lib/data';
import { useSyncedPrefs } from '#lib/prefs';

import { CsvMappingForm } from './CsvMappingForm';
import { ImportFileOptions } from './ImportFileOptions';
import {
  adjustImportRows,
  applyMapping,
  dateFormatForOrder,
  dateFormatToOrder,
  guessDateOrder,
  guessMapping,
  importFileType,
  isDateOrder,
  normalizeFileRows,
  resolveImportCategory,
} from './importParse';
import type { CsvMapping, DateOrder, PreviewRow } from './importParse';
import { ImportPreviewTable } from './ImportPreviewTable';

type Parsed = {
  filepath: string;
  /** Desktop's file type (`csv`, `qif`, `ofx`, `qfx`, `xml`). */
  fileType: string;
  csv: boolean;
  columns: string[];
  rows: Record<string, string>[];
  /** Raw parse-file output for QIF / OFX / CAMT. */
  fileRows: Array<Record<string, unknown>>;
};

/** Options `transactions-parse-file` applies itself (re-parse on change). */
type FileParseOptions = {
  importNotes: boolean;
  swapPayeeMemo: boolean;
  memoFallback: boolean;
};

/** Desktop's per-type pref holding "Swap payee and memo". */
function swapPrefKey(fileType: string, accountId: string) {
  if (fileType === 'qif') return `qif-swap-payee-memo-${accountId}`;
  if (fileType === 'xml') return `camt-swap-payee-memo-${accountId}`;
  if (fileType === 'ofx' || fileType === 'qfx') {
    return `ofx-swap-payee-memo-${accountId}`;
  }
  return null;
}

export function ImportDialog({
  account,
  opened,
  onClose,
}: {
  account: AccountEntity;
  opened: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const prefs = useSyncedPrefs() as Record<string, string | undefined>;
  const { data: categoryData } = useCategories();
  const categoryList = categoryData?.list;
  const [parsed, setParsed] = useState<Parsed | null>(null);
  const [mapping, setMapping] = useState<CsvMapping | null>(null);
  const [hasHeaderRow, setHasHeaderRow] = useState(true);
  const [delimiter, setDelimiter] = useState(',');
  const [skipStart, setSkipStart] = useState(0);
  const [importNotes, setImportNotes] = useState(true);
  const [defaultCleared, setDefaultCleared] = useState(true);
  const [reimportDeleted, setReimportDeleted] = useState(false);
  const [included, setIncluded] = useState<boolean[]>([]);
  const [duplicates, setDuplicates] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Desktop's remaining import options.
  const [encoding, setEncoding] = useState('auto');
  const [skipEnd, setSkipEnd] = useState(0);
  const [memoFallback, setMemoFallback] = useState(true);
  const [swapPayeeMemo, setSwapPayeeMemo] = useState(false);
  // QIF: dates arrive raw (desktop's date format choice); QIF / CSV flip.
  const [dateOrder, setDateOrder] = useState<DateOrder | null>(null);
  const [flipAmount, setFlipAmount] = useState(false);
  const [since, setSince] = useState('');
  const [multiplier, setMultiplier] = useState('');
  const [merge, setMerge] = useState(true);

  // Per-account remembered settings (same synced prefs as desktop), loaded
  // each time the dialog opens (state adjusted during render, not in an effect).
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  if (!opened && loadedFor) setLoadedFor(null);
  if (opened && loadedFor !== account.id) {
    const id = account.id;
    setLoadedFor(id);
    setDelimiter(prefs[`csv-delimiter-${id}`] || ',');
    setHasHeaderRow(prefs[`csv-has-header-${id}`] !== 'false');
    setSkipStart(Number(prefs[`csv-skip-start-lines-${id}`]) || 0);
    setSkipEnd(Number(prefs[`csv-skip-end-lines-${id}`]) || 0);
    setEncoding(prefs[`csv-encoding-${id}`] || 'auto');
    setMemoFallback(prefs[`ofx-fallback-missing-payee-${id}`] !== 'false');
    setReimportDeleted(prefs[`import-reimport-deleted-${id}`] === 'true');
  }

  const reset = () => {
    setParsed(null);
    setMapping(null);
    setError(null);
    setDuplicates(new Set());
  };

  const parse = async (filepath: string, reparse?: FileParseOptions) => {
    setBusy(true);
    setError(null);
    const id = account.id;
    const fileType = importFileType(filepath);
    const csv = fileType === 'csv';
    // First parse of a file: this account's remembered options for its type.
    const swapKey = swapPrefKey(fileType, id);
    const opts: FileParseOptions = reparse ?? {
      importNotes: prefs[`import-notes-${id}-${fileType}`] !== 'false',
      swapPayeeMemo: !!swapKey && prefs[swapKey] === 'true',
      memoFallback,
    };
    if (!reparse) {
      setImportNotes(opts.importNotes);
      setSwapPayeeMemo(opts.swapPayeeMemo);
    }
    const res = (await send('transactions-parse-file', {
      filepath,
      options: {
        hasHeaderRow,
        delimiter: /\.tsv$/i.test(filepath) ? '\t' : delimiter,
        skipStartLines: skipStart,
        skipEndLines: skipEnd,
        encoding,
        fallbackMissingPayeeToMemo: opts.memoFallback,
        swapPayeeAndMemo: opts.swapPayeeMemo,
        importNotes: opts.importNotes,
      },
    })) as {
      errors: Array<{ message: string }>;
      transactions: Array<Record<string, string>>;
    };
    setBusy(false);
    if (res.errors?.length) {
      setError(res.errors.map(e => e.message).join('\n'));
      return;
    }
    const rows = res.transactions ?? [];
    if (csv) {
      const columns = Object.keys(rows[0] ?? {});
      const saved = prefs[`csv-mappings-${id}`];
      const guess = guessMapping(columns, rows);
      // Desktop keeps in/out mode, flip and date format in their own prefs.
      const savedOrder = prefs[`parse-date-${id}-csv`];
      const samples = guess.date
        ? rows.map(r => r[guess.date ?? ''] ?? '')
        : [];
      const savedFormat = isDateOrder(savedOrder)
        ? dateFormatForOrder(savedOrder, samples)
        : null;
      let m: CsvMapping = {
        ...guess,
        dateFormat: savedFormat ?? guess.dateFormat,
        flipAmount: prefs[`flip-amount-${id}-csv`] === 'true',
        inOutMode: prefs[`csv-in-out-mode-${id}`] === 'true',
        outValue: prefs[`csv-out-value-${id}`] ?? '',
      };
      if (saved) {
        try {
          m = { ...m, ...(JSON.parse(saved) as Partial<CsvMapping>) };
        } catch {
          /* ignore broken pref */
        }
      }
      setMapping(m);
      setParsed({ filepath, fileType, csv, columns, rows, fileRows: [] });
    } else {
      if (!reparse) {
        const savedOrder = prefs[`parse-date-${id}-${fileType}`];
        setDateOrder(
          fileType !== 'qif'
            ? null
            : isDateOrder(savedOrder)
              ? savedOrder
              : guessDateOrder(rows.map(r => r.date)),
        );
        setFlipAmount(
          fileType === 'qif' &&
            prefs[`flip-amount-${id}-${fileType}`] === 'true',
        );
      }
      setParsed({
        filepath,
        fileType,
        csv,
        columns: [],
        rows: [],
        fileRows: rows,
      });
    }
  };

  /** Changes a parse-file option and re-reads the file with it. */
  const reparseWith = (patch: Partial<FileParseOptions>) => {
    if (!parsed) return;
    const next = {
      importNotes,
      swapPayeeMemo,
      memoFallback,
      ...patch,
    } satisfies FileParseOptions;
    setImportNotes(next.importNotes);
    setSwapPayeeMemo(next.swapPayeeMemo);
    setMemoFallback(next.memoFallback);
    void parse(parsed.filepath, next);
  };

  const factor = multiplier.trim() ? Number(multiplier) : null;
  const preview = useMemo<PreviewRow[]>(() => {
    if (!parsed) return [];
    const rows =
      parsed.csv && mapping
        ? applyMapping(parsed.rows, mapping)
        : normalizeFileRows(parsed.fileRows, {
            fileType: parsed.fileType,
            dateOrder,
            flip: flipAmount,
          });
    return adjustImportRows(rows, {
      since,
      multiplier: factor != null && Number.isFinite(factor) ? factor : null,
    }).filter((r): r is PreviewRow => r != null);
  }, [parsed, mapping, since, factor, dateOrder, flipAmount]);

  useEffect(() => {
    setIncluded(preview.map(() => true));
  }, [preview]);

  // Ask loot-core which rows are duplicates of existing transactions.
  useEffect(() => {
    if (!merge) {
      setDuplicates(new Set());
      return;
    }
    if (!preview.length) return;
    let cancelled = false;
    const id = setTimeout(async () => {
      const txs = preview
        .map((r, i) => ({ r, i }))
        .filter(({ r }) => r.date && r.amount != null)
        .map(({ r, i }) => ({
          ...r,
          category: resolveImportCategory(r.category, categoryList ?? []),
          account: account.id,
          trx_id: String(i),
        }));
      const res = (await send('transactions-import', {
        accountId: account.id,
        transactions: txs as never,
        isPreview: true,
        opts: { defaultCleared, reimportDeleted },
      })) as {
        updatedPreview?: Array<{
          transaction?: { trx_id?: string };
          ignored?: boolean;
          existing?: unknown;
        }>;
      };
      if (cancelled) return;
      const dup = new Set<number>();
      for (const p of res.updatedPreview ?? []) {
        // loot-core echoes each previewed row back as `transaction`.
        const trxId = p.transaction?.trx_id;
        if (trxId != null && (p.ignored || p.existing)) {
          dup.add(Number(trxId));
        }
      }
      setDuplicates(dup);
      setIncluded(prev => prev.map((v, i) => (dup.has(i) ? false : v)));
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [
    preview,
    account.id,
    defaultCleared,
    reimportDeleted,
    merge,
    categoryList,
  ]);

  const doImport = async () => {
    setBusy(true);
    const txs = preview
      .map((r, i) => ({ r, i }))
      .filter(({ r, i }) => included[i] && r.date && r.amount != null)
      .map(({ r }) => ({
        ...r,
        category: resolveImportCategory(r.category, categoryList ?? []),
        account: account.id,
      }));
    const savePref = (id: string, value: string) =>
      send('preferences/save', { id: id as never, value });
    const id = account.id;
    if (parsed?.csv && mapping) {
      await savePref(`csv-mappings-${id}`, JSON.stringify(mapping));
      await savePref(`csv-in-out-mode-${id}`, String(!!mapping.inOutMode));
      await savePref(`csv-out-value-${id}`, mapping.outValue ?? '');
      await savePref(`csv-delimiter-${id}`, delimiter);
      await savePref(`csv-has-header-${id}`, String(hasHeaderRow));
      await savePref(`csv-skip-start-lines-${id}`, String(skipStart));
      await savePref(`csv-skip-end-lines-${id}`, String(skipEnd));
      await savePref(`csv-encoding-${id}`, encoding);
      await savePref(
        `parse-date-${id}-csv`,
        dateFormatToOrder(mapping.dateFormat),
      );
      await savePref(`flip-amount-${id}-csv`, String(!!mapping.flipAmount));
    } else if (parsed) {
      const type = parsed.fileType;
      if (type === 'qif') {
        if (dateOrder) await savePref(`parse-date-${id}-qif`, dateOrder);
        await savePref(`flip-amount-${id}-qif`, String(flipAmount));
      }
      if (type === 'ofx' || type === 'qfx') {
        await savePref(
          `ofx-fallback-missing-payee-${id}`,
          String(memoFallback),
        );
      }
      const swapKey = swapPrefKey(type, id);
      if (swapKey) await savePref(swapKey, String(swapPayeeMemo));
      await savePref(`import-notes-${id}-${type}`, String(importNotes));
    }
    await savePref(`import-reimport-deleted-${id}`, String(reimportDeleted));
    if (!merge) {
      // "Merge with existing transactions" off: add everything as new (desktop).
      await send('api/transactions-add', {
        accountId: account.id,
        transactions: txs.map(tx => ({
          ...tx,
          cleared: defaultCleared,
        })) as never,
      });
      setBusy(false);
      await queryClient.invalidateQueries({ queryKey: ['transactions'] });
      toast(t('Imported {{count}} transactions', { count: txs.length }), {
        tone: 'success',
      });
      reset();
      onClose();
      return;
    }
    const res = (await send('transactions-import', {
      accountId: account.id,
      transactions: txs as never,
      isPreview: false,
      opts: { defaultCleared, reimportDeleted },
    })) as {
      errors: Array<{ message: string }>;
      added: string[];
      updated: string[];
    };
    setBusy(false);
    if (res.errors?.length) {
      setError(res.errors.map(e => e.message).join('\n'));
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ['transactions'] });
    toast(
      t('Imported {{added}} new and updated {{updated}} transactions', {
        added: res.added?.length ?? 0,
        updated: res.updated?.length ?? 0,
      }),
      {
        tone: 'success',
      },
    );
    reset();
    onClose();
  };

  const count = preview.filter(
    (r, i) => included[i] && r.date && r.amount != null,
  ).length;

  return (
    <Dialog
      opened={opened}
      onClose={() => {
        reset();
        onClose();
      }}
      title={t('Import transactions')}
      size={parsed ? 880 : 480}
      footer={
        parsed ? (
          <>
            <Button className="mr-auto" onClick={reset}>
              <Trans>Choose another file</Trans>
            </Button>
            <Button onClick={onClose}>
              <Trans>Cancel</Trans>
            </Button>
            <Button
              variant="primary"
              disabled={busy || count === 0}
              onClick={() => void doImport()}
            >
              {t('Import {{count}} transactions', { count })}
            </Button>
          </>
        ) : undefined
      }
    >
      {!parsed ? (
        <div className="space-y-4 text-[13px]">
          <p>
            {t(
              'Download transactions from your bank, then import the file here.',
            )}
          </p>
          <p className="text-ink-muted">
            {t('Supported formats: CSV, QIF, OFX, QFX and CAMT.053 (XML).')}
          </p>
          <div className="rounded-xl bg-primary-soft/60 p-3 text-[12px]">
            {t(
              'Worried about duplicates? Transactions that match ones you already have are found and skipped automatically.',
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={hasHeaderRow}
                onChange={e => setHasHeaderRow(e.target.checked)}
                className="size-4 accent-[var(--color-primary)]"
              />
              {t('CSV has a header row')}
            </label>
            <label className="flex items-center gap-2">
              <Trans>Delimiter</Trans>
              <select
                value={delimiter}
                onChange={e => setDelimiter(e.target.value)}
                className={cn(inputClass, 'h-8 text-[13px] w-24 px-2')}
              >
                <option value=",">,</option>
                <option value=";">;</option>
                <option value="|">|</option>
                <option value={'\t'}>
                  <Trans>Tab</Trans>
                </option>
              </select>
            </label>
            <label className="flex items-center gap-2">
              <Trans>Skip lines at start</Trans>
              <input
                type="number"
                min={0}
                value={skipStart}
                onChange={e => setSkipStart(Number(e.target.value))}
                className={cn(inputClass, 'h-8 text-[13px] w-20 px-2')}
              />
            </label>
            <label className="flex items-center gap-2">
              <Trans>Skip lines at end</Trans>
              <input
                type="number"
                min={0}
                value={skipEnd}
                onChange={e => setSkipEnd(Number(e.target.value))}
                className={cn(inputClass, 'h-8 text-[13px] w-20 px-2')}
              />
            </label>
            <label className="flex items-center gap-2">
              <Trans>Encoding</Trans>
              <select
                value={encoding}
                onChange={e => setEncoding(e.target.value)}
                className={cn(inputClass, 'h-8 text-[13px] w-36 px-2')}
              >
                <option value="auto">{t('Auto (detect)')}</option>
                <option value="utf-8">{t('UTF-8')}</option>
                <option value="utf-16le">{t('UTF-16 LE')}</option>
                <option value="utf-16be">{t('UTF-16 BE')}</option>
                <option value="windows-1252">{t('Windows-1252')}</option>
                <option value="windows-1250">{t('Windows-1250')}</option>
                <option value="iso-8859-2">{t('ISO-8859-2')}</option>
              </select>
            </label>
          </div>
          {error && (
            <p className="rounded-lg bg-danger-soft p-2 text-danger">{error}</p>
          )}
          <FileDrop
            extensions={IMPORT_EXTENSIONS}
            disabled={busy}
            onFile={path => void parse(path)}
            title={t('Drop a bank file here or click to choose one')}
          />
        </div>
      ) : (
        <div className="space-y-4 text-[13px]">
          <p>
            {t(
              '{{count}} transactions from {{file}} will be imported into {{account}}.',
              {
                count,
                file: parsed.filepath.split('/').pop(),
                account: account.name,
              },
            )}
          </p>
          {parsed.csv && mapping && (
            <CsvMappingForm
              columns={parsed.columns}
              value={mapping}
              onChange={setMapping}
            />
          )}
          {!parsed.csv && (
            <ImportFileOptions
              fileType={parsed.fileType}
              dateOrder={dateOrder}
              onDateOrder={setDateOrder}
              invalidDates={
                parsed.fileType === 'qif'
                  ? preview.filter(r => !r.date).length
                  : 0
              }
              flipAmount={flipAmount}
              onFlipAmount={setFlipAmount}
              importNotes={importNotes}
              onImportNotes={v => reparseWith({ importNotes: v })}
              swapPayeeMemo={swapPayeeMemo}
              onSwapPayeeMemo={v => reparseWith({ swapPayeeMemo: v })}
              memoFallback={memoFallback}
              onMemoFallback={v => reparseWith({ memoFallback: v })}
              disabled={busy}
            />
          )}
          <ImportPreviewTable
            rows={preview}
            included={included}
            duplicates={duplicates}
            onToggle={i =>
              setIncluded(prev => prev.map((v, j) => (j === i ? !v : v)))
            }
          />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <label className="flex items-center gap-2">
              <Trans>Only import transactions since</Trans>
              <DateInput
                value={since}
                onChange={v => setSince(v)}
                className={cn(inputClass, 'h-8 text-[13px] px-2')}
              />
            </label>
            <label className="flex items-center gap-2">
              <Trans>Multiply amounts by</Trans>
              <input
                inputMode="decimal"
                placeholder="1"
                value={multiplier}
                aria-invalid={factor != null && !Number.isFinite(factor)}
                onChange={e => setMultiplier(e.target.value)}
                className={cn(
                  inputClass,
                  'h-8 text-[13px] w-20 px-2 text-right',
                )}
              />
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={merge}
                onChange={e => setMerge(e.target.checked)}
                className="size-4 accent-[var(--color-primary)]"
              />
              <Trans>Merge with existing transactions</Trans>
            </label>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={defaultCleared}
                onChange={e => setDefaultCleared(e.target.checked)}
                className="size-4 accent-[var(--color-primary)]"
              />
              <Trans>Mark imported transactions as cleared</Trans>
            </label>
            <label
              className={cn(
                'flex items-center gap-2',
                !merge && 'pointer-events-none opacity-50',
              )}
            >
              <input
                type="checkbox"
                disabled={!merge}
                checked={reimportDeleted}
                onChange={e => setReimportDeleted(e.target.checked)}
                className="size-4 accent-[var(--color-primary)]"
              />
              {t('Re-import deleted transactions')}
            </label>
          </div>
          {error && (
            <p className="rounded-lg bg-danger-soft p-2 text-danger">{error}</p>
          )}
        </div>
      )}
    </Dialog>
  );
}

const IMPORT_EXTENSIONS = ['qif', 'ofx', 'qfx', 'csv', 'tsv', 'xml'];
