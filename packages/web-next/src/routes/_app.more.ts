import { createFileRoute } from '@tanstack/react-router';

import { MobileMore } from '#features/mobile/MobileMore';

export const Route = createFileRoute('/_app/more')({
  component: MobileMore,
});
