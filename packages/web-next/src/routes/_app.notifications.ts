import { createFileRoute } from '@tanstack/react-router';

import { NotificationsPage } from '#features/news/NotificationsPage';

export const Route = createFileRoute('/_app/notifications')({
  component: NotificationsPage,
});
