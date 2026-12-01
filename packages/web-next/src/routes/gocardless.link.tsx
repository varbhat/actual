import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { createFileRoute } from '@tanstack/react-router';

// GoCardless returns here after the bank login; the opener keeps polling.
export const Route = createFileRoute('/gocardless/link')({
  component: function GoCardlessLink() {
    const { t } = useTranslation();
    useEffect(() => window.close(), []);
    return (
      <p className="p-10 text-center">
        {t(
          'The window should close automatically. If nothing happened you can close this window or tab.',
        )}
      </p>
    );
  },
});
