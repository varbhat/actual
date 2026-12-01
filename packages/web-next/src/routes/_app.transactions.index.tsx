import { createFileRoute } from '@tanstack/react-router';

import { AccountPage } from '#features/accounts/AccountPage';
import { MobileTransactionsTab } from '#features/mobile/MobileTransactionsTab';
import { useIsNarrow } from '#lib/useIsNarrow';

// Phone "Transactions" tab (YNAB's Spending tab); on wider screens it is the
// all-accounts register.
export const Route = createFileRoute('/_app/transactions/')({
  component: function Transactions() {
    return useIsNarrow() ? (
      <MobileTransactionsTab />
    ) : (
      <AccountPage accountId={null} />
    );
  },
});
