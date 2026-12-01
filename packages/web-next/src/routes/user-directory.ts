import { createFileRoute } from '@tanstack/react-router';

import { UserDirectoryPage } from '#features/manager/UserDirectoryPage';

export const Route = createFileRoute('/user-directory')({
  component: UserDirectoryPage,
});
