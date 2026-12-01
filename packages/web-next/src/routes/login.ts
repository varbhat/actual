import { createFileRoute } from '@tanstack/react-router';

import { LoginPage } from '#features/manager/LoginPage';

export const Route = createFileRoute('/login')({
  component: LoginPage,
});
