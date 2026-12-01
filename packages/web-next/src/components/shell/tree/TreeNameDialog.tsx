import { useState } from 'react';
import { Trans } from 'react-i18next';

// Rename an account or account group from the sidebar's context menu.
import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { TextInput } from '#components/ui/TextInput';

export function TreeNameDialog({
  title,
  label,
  initial,
  onClose,
  onSave,
}: {
  title: string;
  label: string;
  initial: string;
  onClose: () => void;
  onSave: (name: string) => Promise<void>;
}) {
  const [name, setName] = useState(initial);
  const trimmed = name.trim();
  const save = async () => {
    if (!trimmed) return;
    if (trimmed !== initial) await onSave(trimmed);
    onClose();
  };
  return (
    <Dialog
      opened
      onClose={onClose}
      title={title}
      size={380}
      footer={
        <>
          <Button onClick={onClose}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            disabled={!trimmed}
            onClick={() => void save()}
          >
            <Trans>Save</Trans>
          </Button>
        </>
      }
    >
      <form
        onSubmit={e => {
          e.preventDefault();
          void save();
        }}
      >
        <TextInput
          autoFocus
          aria-label={label}
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </form>
    </Dialog>
  );
}
