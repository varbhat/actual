import { createFileRoute } from '@tanstack/react-router';

import { ChangePasswordPage } from '#features/manager/ChangePasswordPage';

export const Route = createFileRoute('/change-password')({
  component: ChangePasswordPage,
});
