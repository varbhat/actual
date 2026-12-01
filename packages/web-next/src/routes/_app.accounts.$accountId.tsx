import { createFileRoute } from '@tanstack/react-router';

import { AccountPage } from '#features/accounts/AccountPage';
import { MobileRegister } from '#features/mobile/MobileRegister';
import { useIsNarrow } from '#lib/useIsNarrow';

export const Route = createFileRoute('/_app/accounts/$accountId')({
  component: function Account() {
    const { accountId } = Route.useParams();
    return useIsNarrow() ? (
      <MobileRegister accountId={accountId} />
    ) : (
      <AccountPage accountId={accountId} />
    );
  },
});
