// Short description of a recurring date (Actual RecurConfig) for buttons and
// rule summaries.
import type { RecurConfig } from '@actual-app/core/types/models';
import { t } from 'i18next';

function everyText({ frequency, interval }: RecurConfig): string {
  const n = interval ?? 1;
  switch (frequency) {
    case 'daily':
      return n === 1 ? t('Every day') : t('Every {{n}} days', { n });
    case 'weekly':
      return n === 1 ? t('Every week') : t('Every {{n}} weeks', { n });
    case 'monthly':
      return n === 1 ? t('Every month') : t('Every {{n}} months', { n });
    case 'yearly':
      return n === 1 ? t('Every year') : t('Every {{n}} years', { n });
    default:
      return String(frequency);
  }
}

export function recurringText(
  config: RecurConfig,
  formatDate: (date: string) => string = d => d,
): string {
  const every = everyText(config);
  return config.start
    ? t('{{every}}, starting {{start}}', {
        every,
        start: formatDate(config.start),
      })
    : every;
}
