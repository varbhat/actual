import { useTranslation } from 'react-i18next';

import { X } from 'lucide-react';

export type ToastTone = 'info' | 'error' | 'success' | 'warning';

/** The dark pill rendered for each `toast()` (YNAB tips / Actual notifications). */
export function ToastCard({
  title,
  message,
  tone,
  action,
  onAction,
  onDismiss,
}: {
  title?: string;
  message: string;
  tone: ToastTone;
  action?: { label: string };
  onAction: () => void;
  onDismiss: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="pointer-events-auto flex max-w-[min(560px,calc(100vw-32px))] items-center gap-3 rounded-xl bg-[#191a36] px-4 py-2.5 text-[13px] text-white shadow-bar">
      {tone === 'error' && (
        <span className="size-2 shrink-0 rounded-full bg-overspent-bg" />
      )}
      {tone === 'success' && (
        <span className="size-2 shrink-0 rounded-full bg-funded-bg" />
      )}
      {tone === 'warning' && (
        <span className="size-2 shrink-0 rounded-full bg-underfunded-bg" />
      )}
      <span className="whitespace-pre-line">
        {title && <strong className="block">{title}</strong>}
        {message}
      </span>
      {action && (
        <button
          type="button"
          className="font-semibold text-[#aab0ff] hover:underline"
          onClick={onAction}
        >
          {action.label}
        </button>
      )}
      <button
        type="button"
        aria-label={t('Dismiss')}
        className="text-white/60 hover:text-white"
        onClick={onDismiss}
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
