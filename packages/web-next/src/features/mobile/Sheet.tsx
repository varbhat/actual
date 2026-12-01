import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Drawer } from '@mantine/core';
import { X } from 'lucide-react';

/** Bottom sheet for phone layouts, on Mantine's headless Drawer (focus trap, Escape, scroll lock, slide-up). */
export function Sheet({
  opened,
  onClose,
  title,
  children,
}: {
  opened: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <Drawer.Root
      opened={opened}
      onClose={onClose}
      position="bottom"
      zIndex={300}
      transitionProps={{ duration: 200 }}
      classNames={{
        // Inner spans the screen; let clicks through to the overlay (closes).
        inner:
          'pointer-events-none fixed inset-0 z-[301] flex flex-col justify-end',
        content:
          'pointer-events-auto relative max-h-[90dvh] overflow-y-auto rounded-t-3xl bg-canvas text-ink shadow-dialog outline-none',
      }}
    >
      <Drawer.Overlay className="fixed inset-0 z-[300] bg-scrim" />
      <Drawer.Content>
        <div className="sticky top-0 z-10 flex items-center gap-2 bg-canvas px-4 pt-3 pb-2">
          <div className="mx-auto h-1 w-10 rounded-full bg-line-strong" />
        </div>
        {title && (
          <div className="flex items-center px-4 pb-2">
            <Drawer.Title className="flex-1 text-lg font-bold">
              {title}
            </Drawer.Title>
            <button
              type="button"
              aria-label={t('Close')}
              onClick={onClose}
              className="rounded-full p-1.5 text-primary hover:bg-primary-soft"
            >
              <X className="size-5" />
            </button>
          </div>
        )}
        {children}
      </Drawer.Content>
    </Drawer.Root>
  );
}
