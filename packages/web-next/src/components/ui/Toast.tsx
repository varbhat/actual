// Toasts on @mantine/notifications: dark pill at the bottom centre, like
// YNAB's tips and Actual's notifications. Call `toast('…')` from anywhere.
import { Notifications, notifications } from '@mantine/notifications';

import { ToastCard } from './ToastCard';
import type { ToastTone } from './ToastCard';

let nextId = 1;
/** Caller-supplied `id` → the Mantine id of the toast currently shown for it. */
const shownByKey = new Map<string, string>();

/** Shows a notification. `id` dedupes (replaces a toast with the same id); `sticky` keeps it until dismissed. */
export function toast(
  message: string,
  opts: {
    tone?: ToastTone;
    action?: { label: string; run: () => void };
    timeout?: number;
    title?: string;
    sticky?: boolean;
    id?: string;
    /** Called when the user closes the toast with ×. */
    onClose?: () => void;
  } = {},
) {
  // A fresh Mantine id per call, so a replaced toast restarts its timer.
  const id = `toast-${nextId++}`;
  const key = opts.id;
  if (key) {
    const previous = shownByKey.get(key);
    if (previous) notifications.hide(previous);
    shownByKey.set(key, id);
  }
  const tone = opts.tone ?? 'info';
  const hide = () => notifications.hide(id);
  notifications.show({
    id,
    message: '',
    role: tone === 'error' ? 'alert' : 'status',
    autoClose: opts.sticky ? false : (opts.timeout ?? 5000),
    onClose: () => {
      if (key && shownByKey.get(key) === id) shownByKey.delete(key);
    },
    renderNotification: () => (
      <ToastCard
        title={opts.title}
        message={message}
        tone={tone}
        action={opts.action}
        onAction={() => {
          opts.action?.run();
          hide();
        }}
        onDismiss={() => {
          opts.onClose?.();
          hide();
        }}
      />
    ),
  });
}

/** Removes the toast shown with this `id` option, if any. */
export function dismissToast(key: string) {
  const id = shownByKey.get(key);
  if (id) notifications.hide(id);
}

export function Toaster() {
  return (
    <Notifications
      position="bottom-center"
      limit={8}
      aria-live="polite"
      classNames={{
        root: 'pointer-events-none fixed bottom-6 left-1/2 z-[500] w-max max-w-[calc(100vw-32px)] -translate-x-1/2 [&>div]:flex [&>div]:flex-col [&>div]:items-center [&>div]:gap-2',
        notification: 'flex justify-center',
      }}
    />
  );
}
