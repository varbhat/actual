import { createFileRoute } from '@tanstack/react-router';

import { ConfigServerPage } from '#features/manager/ConfigServerPage';

export const Route = createFileRoute('/config-server')({
  component: ConfigServerPage,
});
