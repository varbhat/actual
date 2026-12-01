import { createFileRoute } from '@tanstack/react-router';

import { MobileTransactionEditor } from '#features/mobile/MobileTransactionEditor';

export const Route = createFileRoute('/_app/transactions/$transactionId')({
  validateSearch: (s: Record<string, unknown>): { account?: string } =>
    typeof s.account === 'string' ? { account: s.account } : {},
  component: function Transaction() {
    const { transactionId } = Route.useParams();
    const { account } = Route.useSearch();
    return (
      <div className="relative mx-auto h-full w-full max-w-xl">
        <MobileTransactionEditor
          key={transactionId}
          transactionId={transactionId}
          defaultAccount={account}
        />
      </div>
    );
  },
});
