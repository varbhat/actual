import { createFileRoute } from '@tanstack/react-router';

import { BootstrapPage } from '#features/manager/BootstrapPage';

export const Route = createFileRoute('/bootstrap')({
  component: BootstrapPage,
});
