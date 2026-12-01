import { createFileRoute } from '@tanstack/react-router';

import { BankSyncPage } from '#features/banksync/BankSyncPage';

export const Route = createFileRoute('/_app/bank-sync')({
  component: BankSyncPage,
});
