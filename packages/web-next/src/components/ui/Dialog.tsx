import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

// Centred modal dialog (YNAB style): title left, × right, footer actions right.
import { Modal } from '@mantine/core';
import { X } from 'lucide-react';

import { cn } from './cn';

export function Dialog({
  opened,
  onClose,
  title,
  children,
  footer,
  size = 480,
  className,
}: {
  opened: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: number | string;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <Modal.Root
      opened={opened}
      onClose={onClose}
      centered
      size={size}
      zIndex={400}
      styles={{
        content: {
          width: `min(calc(100vw - 32px), ${typeof size === 'number' ? `${size}px` : size})`,
        },
      }}
      classNames={{
        // The full-screen inner layer lets clicks through to the overlay, so
        // clicking outside the dialog closes it.
        inner:
          'pointer-events-none fixed inset-0 z-[401] flex items-center justify-center p-4',
        content: cn(
          'pointer-events-auto relative flex max-h-[90dvh] flex-col overflow-hidden rounded-2xl bg-canvas text-ink shadow-dialog outline-none',
          className,
        ),
      }}
    >
      <Modal.Overlay className="fixed inset-0 z-[400] bg-scrim backdrop-blur-[1px]" />
      <Modal.Content>
        <header className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <Modal.Title className="text-lg font-bold">{title}</Modal.Title>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Close')}
            className="-mr-1 rounded-lg p-1 text-primary hover:bg-primary-soft"
          >
            <X className="size-5" />
          </button>
        </header>
        <Modal.Body className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {children}
        </Modal.Body>
        {footer && (
          <footer className="flex items-center justify-end gap-2 px-5 pt-1 pb-4">
            {footer}
          </footer>
        )}
      </Modal.Content>
    </Modal.Root>
  );
}
