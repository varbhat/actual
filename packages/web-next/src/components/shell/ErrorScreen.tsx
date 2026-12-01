import { useState } from 'react';
import { Trans } from 'react-i18next';

// Shown when a page crashes (Actual's FeatureErrorFallback), instead of a blank screen.
import type { ErrorComponentProps } from '@tanstack/react-router';

import { Button } from '#components/ui/Button';

export function ErrorScreen({ error, reset }: ErrorComponentProps) {
  const [details, setDetails] = useState(false);
  return (
    <div className="grid h-full min-h-[60vh] place-items-center bg-band p-6">
      <div className="max-w-md rounded-2xl bg-canvas p-6 text-center shadow-[0_0_0_1px_var(--color-line)]">
        <h1 className="text-xl font-bold">
          <Trans>Something went wrong</Trans>
        </h1>
        <p className="mt-2 text-[14px] text-ink-muted">
          <Trans>
            This page hit an error. Your data is safe; try again, or reload the
            app.
          </Trans>
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <Button onClick={reset}>
            <Trans>Try again</Trans>
          </Button>
          <Button variant="primary" onClick={() => window.location.reload()}>
            <Trans>Reload app</Trans>
          </Button>
        </div>
        <button
          type="button"
          onClick={() => setDetails(d => !d)}
          className="mt-3 text-[12px] font-semibold text-primary"
        >
          {details ? <Trans>Hide details</Trans> : <Trans>Show details</Trans>}
        </button>
        {details && (
          <pre className="mt-2 max-h-40 overflow-auto rounded-lg bg-surface p-2 text-left text-[11px] whitespace-pre-wrap">
            {error instanceof Error
              ? (error.stack ?? error.message)
              : String(error)}
          </pre>
        )}
      </div>
    </div>
  );
}
