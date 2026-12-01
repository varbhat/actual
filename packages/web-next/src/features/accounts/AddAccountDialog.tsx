import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft, CheckCircle2, Landmark } from 'lucide-react';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { Field, MoneyInput, TextInput } from '#components/ui/Input';
import { send } from '#lib/backend';
import { parseMoney } from '#lib/format';

import { ChoiceCard } from './ChoiceCard';
import { TypeOption } from './TypeOption';

type Step = 'choose' | 'local' | 'done';

export function AddAccountDialog({
  opened,
  onClose,
}: {
  opened: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [step, setStep] = useState<Step>('choose');
  const [name, setName] = useState('');
  const [offBudget, setOffBudget] = useState(false);
  const [balance, setBalance] = useState('');
  const [createdId, setCreatedId] = useState<string | null>(null);

  const reset = () => {
    setStep('choose');
    setName('');
    setOffBudget(false);
    setBalance('');
  };
  const close = () => {
    onClose();
    setTimeout(reset, 200);
  };

  const create = useMutation({
    mutationFn: () =>
      send('account-create', {
        name: name.trim(),
        balance: parseMoney(balance) ?? 0,
        offBudget,
      }),
    onSuccess: id => {
      setCreatedId(id as string);
      setStep('done');
      void queryClient.invalidateQueries({ queryKey: ['accounts'] });
    },
  });

  const title =
    step === 'choose'
      ? t('Add account')
      : step === 'local'
        ? t('Add local account')
        : t('Add local account');

  return (
    <Dialog
      opened={opened}
      onClose={close}
      title={
        <span className="flex items-center gap-2">
          {step === 'local' && (
            <button
              type="button"
              onClick={() => setStep('choose')}
              aria-label={t('Back')}
              className="text-primary"
            >
              <ArrowLeft className="size-5" />
            </button>
          )}
          {title}
        </span>
      }
      size={440}
      footer={
        step === 'local' ? (
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            disabled={!name.trim() || create.isPending}
            onClick={() => create.mutate()}
          >
            <Trans>Create account</Trans>
          </Button>
        ) : step === 'done' ? (
          <>
            <Button size="lg" className="flex-1" onClick={reset}>
              <Trans>Add another</Trans>
            </Button>
            <Button
              variant="primary"
              size="lg"
              className="flex-1"
              onClick={() => {
                close();
                if (createdId) {
                  void navigate({
                    to: '/accounts/$accountId',
                    params: { accountId: createdId },
                  });
                }
              }}
            >
              <Trans>Done</Trans>
            </Button>
          </>
        ) : null
      }
    >
      {step === 'choose' && (
        <div className="space-y-3">
          <p className="text-[13px] text-ink-muted">
            {t(
              'Link an account to download transactions automatically, or track it yourself.',
            )}
          </p>
          <ChoiceCard
            icon={<Landmark className="size-5" />}
            title={t('Link bank account with bank sync')}
            body={t(
              'Connect through GoCardless, SimpleFIN, Enable Banking, Pluggy or Akahu.',
            )}
            onClick={() => {
              close();
              void navigate({ to: '/bank-sync' });
            }}
          />
          <div className="flex items-center gap-3 text-xs text-ink-faint">
            <span className="h-px flex-1 bg-line" /> {t('or')}{' '}
            <span className="h-px flex-1 bg-line" />
          </div>
          <Button
            variant="secondary"
            size="lg"
            className="w-full"
            onClick={() => setStep('local')}
          >
            <Trans>Create a local account</Trans>
          </Button>
        </div>
      )}
      {step === 'local' && (
        <form
          className="space-y-4"
          onSubmit={e => {
            e.preventDefault();
            if (name.trim()) create.mutate();
          }}
        >
          <p className="text-[13px] text-ink-muted">
            {t("Let's go! You can link this account to your bank at any time.")}
          </p>
          <Field label={t('Give it a name')}>
            <TextInput
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </Field>
          <fieldset className="space-y-2">
            <legend className="mb-1.5 text-[13px] font-semibold">
              <Trans>What kind of account is it?</Trans>
            </legend>
            <TypeOption
              selected={!offBudget}
              onSelect={() => setOffBudget(false)}
              title={t('On budget')}
              body={t(
                'Money you plan to spend: checking, savings, cash and credit cards.',
              )}
            />
            <TypeOption
              selected={offBudget}
              onSelect={() => setOffBudget(true)}
              title={t('Off budget')}
              body={t(
                'Tracked for net worth only: investments, mortgages and other loans.',
              )}
            />
          </fieldset>
          <Field label={t('What is the current balance?')}>
            <MoneyInput
              value={balance}
              onChange={e => setBalance(e.target.value)}
              placeholder="0.00"
            />
          </Field>
          <button type="submit" hidden />
        </form>
      )}
      {step === 'done' && (
        <div className="flex flex-col items-center py-6 text-center">
          <CheckCircle2 className="size-14 text-[#4c9a1a]" strokeWidth={2.2} />
          <p className="mt-3 text-lg font-bold">
            <Trans>Success!</Trans>
          </p>
          <p className="mt-1 max-w-72 text-[13px] text-ink-muted">
            {t('Add transactions yourself, or import a file from your bank.')}
          </p>
        </div>
      )}
    </Dialog>
  );
}
