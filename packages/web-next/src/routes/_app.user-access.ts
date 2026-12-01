import { createFileRoute } from '@tanstack/react-router';

import { UserAccessPage } from '#features/manager/UserAccessPage';

export const Route = createFileRoute('/_app/user-access')({
  component: UserAccessPage,
});
