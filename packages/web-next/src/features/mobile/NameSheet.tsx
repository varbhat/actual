import { useState } from 'react';
import { Trans } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { TextInput } from '#components/ui/Input';
import { useAutoFocus } from '#lib/useAutoFocus';

import { Sheet } from './Sheet';

/** Bottom sheet with one name field (new / rename category or group). */
export function NameSheet({
  title,
  initial = '',
  placeholder,
  saveLabel,
  onSave,
  onClose,
}: {
  title: string;
  initial?: string;
  placeholder?: string;
  saveLabel?: string;
  onSave: (name: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial);
  const ref = useAutoFocus<HTMLInputElement>();
  const trimmed = name.trim();
  return (
    <Sheet opened onClose={onClose} title={title}>
      <form
        className="space-y-3 px-4 pb-[max(16px,env(safe-area-inset-bottom))]"
        onSubmit={e => {
          e.preventDefault();
          if (!trimmed) return;
          onSave(trimmed);
          onClose();
        }}
      >
        <TextInput
          ref={ref}
          value={name}
          placeholder={placeholder}
          onChange={e => setName(e.target.value)}
        />
        <Button
          type="submit"
          variant="primary"
          className="h-11 w-full"
          disabled={!trimmed || trimmed === initial}
        >
          {saveLabel ?? <Trans>Save</Trans>}
        </Button>
      </form>
    </Sheet>
  );
}
