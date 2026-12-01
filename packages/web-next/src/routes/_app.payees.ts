import { createFileRoute } from '@tanstack/react-router';

import { PayeesPage } from '#features/payees/PayeesPage';

export const Route = createFileRoute('/_app/payees')({
  component: PayeesPage,
});
