import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Close account: like Actual, a non-zero balance must be transferred to
// another account (or, for off-budget, optionally written off to a category).
import type { AccountEntity } from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';

import { AccountPicker } from '#components/pickers/AccountPicker';
import { CategoryPicker } from '#components/pickers/CategoryPicker';
import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { Field } from '#components/ui/Field';
import { send } from '#lib/backend';
import { formatMoney } from '#lib/format';

export function CloseAccountDialog({
  account,
  balance,
  opened,
  onClose,
}: {
  account: AccountEntity;
  balance: number;
  opened: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [transferTo, setTransferTo] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const needsTransfer = balance !== 0;
  const close = async (forced = false) => {
    await send('account-close', {
      id: account.id,
      transferAccountId: transferTo ?? undefined,
      categoryId: category ?? undefined,
      forced,
    });
    await queryClient.invalidateQueries({ queryKey: ['accounts'] });
    onClose();
  };
  return (
    <Dialog
      opened={opened}
      onClose={onClose}
      title={t('Close account')}
      size={440}
      footer={
        <>
          {needsTransfer && (
            <Button
              variant="danger"
              className="mr-auto"
              onClick={() => void close(true)}
            >
              <Trans>Force close</Trans>
            </Button>
          )}
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            disabled={needsTransfer && !transferTo}
            onClick={() => void close()}
          >
            <Trans>Close account</Trans>
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-[13px]">
        <p>
          {t('Are you sure you want to close "{{name}}"?', {
            name: account.name,
          })}
        </p>
        {needsTransfer && (
          <>
            <p className="text-ink-muted">
              {t(
                'This account has a balance of {{amount}}. Choose an account to transfer it to.',
                { amount: formatMoney(balance) },
              )}
            </p>
            <Field label={t('Transfer balance to')}>
              <AccountPicker
                value={transferTo}
                onChange={setTransferTo}
                excludeId={account.id}
              />
            </Field>
            {!account.offbudget && (
              <Field
                label={t(
                  'Category for the transfer (only needed if the other account is off budget)',
                )}
              >
                <CategoryPicker value={category} onChange={setCategory} />
              </Field>
            )}
          </>
        )}
      </div>
    </Dialog>
  );
}
