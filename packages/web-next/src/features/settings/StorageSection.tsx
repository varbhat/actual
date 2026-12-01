import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { toast } from '#components/ui/Toast';
import {
  describePreviousStorageError,
  getActiveStorageBackend,
  getStoredStorageBackend,
  returnToPreviousStorage,
  switchToNewStorage,
} from '#lib/storage';
import type { StorageBackend } from '#lib/storage';

import { Section } from './Section';

/**
 * The browser storage engine for budget files (desktop's "New browser
 * storage engine"). Turning it on only stores the choice: budgets move when
 * next opened. Turning it off moves every budget back first. Both reload.
 */
export function StorageSection() {
  const { t } = useTranslation();
  const [active, setActive] = useState<StorageBackend | null>(null);
  const [switching, setSwitching] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void getActiveStorageBackend().then(backend => {
      if (!cancelled) setActive(backend);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  // The engine actually running decides, so one click puts a stored choice
  // that differs from it right.
  const isNew = (active ?? getStoredStorageBackend()) !== 'legacy';
  const description =
    active === 'opfs'
      ? t('private file system (OPFS)')
      : active === 'memory-idb'
        ? t('in memory, saved to IndexedDB')
        : active === 'legacy'
          ? t('absurd-sql, IndexedDB blocks')
          : null;

  const toggle = async () => {
    setSwitching(true);
    if (!isNew) {
      switchToNewStorage();
      return;
    }
    const error = await returnToPreviousStorage();
    if (error) {
      toast(describePreviousStorageError(error), { tone: 'error' });
      setSwitching(false);
    }
  };

  return (
    <Section
      id="storage"
      title={t('Browser storage engine')}
      description={
        <>
          <Trans>
            The new engine keeps budget files in the browser&apos;s private file
            system using SQLite&apos;s own WebAssembly build. Budgets move over
            when they are next opened, and move back when you switch off. Close
            Actual in all other tabs before changing this; the app reloads.
          </Trans>
          {description && (
            <span className="mt-1 block">
              {t('Currently active: {{backendDescription}}.', {
                backendDescription: description,
              })}
            </span>
          )}
        </>
      }
      action={
        <Button
          variant="secondary"
          disabled={switching}
          onClick={() => void toggle()}
        >
          {isNew ? t('Use previous engine') : t('Use new engine')}
        </Button>
      }
    />
  );
}
