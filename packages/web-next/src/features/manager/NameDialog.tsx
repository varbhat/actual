import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { TextInput } from '#components/ui/TextInput';

export function NameDialog({
  opened,
  title,
  initial,
  submitLabel,
  onSubmit,
  onClose,
}: {
  opened: boolean;
  title: string;
  initial: string;
  submitLabel: string;
  onSubmit: (name: string) => Promise<string | void>;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [name, setName] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (opened) {
      setName(initial);
      setError(null);
    }
  }, [opened, initial]);
  const submit = async () => {
    const err = await onSubmit(name.trim());
    if (err) setError(err);
  };
  return (
    <Dialog
      opened={opened}
      onClose={onClose}
      title={title}
      size={440}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            disabled={!name.trim()}
            onClick={() => void submit()}
          >
            {submitLabel}
          </Button>
        </>
      }
    >
      <form
        onSubmit={e => {
          e.preventDefault();
          void submit();
        }}
      >
        <TextInput
          autoFocus
          aria-label={t('Name')}
          value={name}
          onChange={e => setName(e.target.value)}
        />
        {error && <p className="mt-2 text-[13px] text-danger">{error}</p>}
      </form>
    </Dialog>
  );
}
