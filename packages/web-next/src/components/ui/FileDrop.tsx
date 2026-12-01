import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

// Drop area for importing a file (drag a file onto it, or click / Enter to
// browse), on @mantine/dropzone. The file is uploaded to the backend's
// virtual FS like `Actual.openFileDialog` does, and `onFile` gets its path.
import { Dropzone } from '@mantine/dropzone';
import { Upload } from 'lucide-react';

import { send } from '#lib/backend';

import { cn } from './cn';
import { toast } from './Toast';

/** Uploads a picked/dropped file for the backend; resolves to its path. */
async function uploadFile(file: File) {
  const filename = file.name.replace(/.*(\.[^.]*)/, 'file$1');
  await send('upload-file-web', {
    filename,
    contents: await file.arrayBuffer(),
  });
  return `/uploads/${filename}`;
}

export function FileDrop({
  extensions,
  onFile,
  disabled,
  title,
  description,
  className,
}: {
  /** Accepted extensions without the dot, e.g. `['csv', 'qif']`. */
  extensions: string[];
  onFile: (filepath: string, file: File) => void;
  disabled?: boolean;
  title?: ReactNode;
  description?: ReactNode;
  className?: string;
}) {
  const { t } = useTranslation();
  const exts = extensions.map(e => `.${e.toLowerCase()}`);
  const isAccepted = (name: string) =>
    exts.some(e => name.toLowerCase().endsWith(e));
  return (
    <Dropzone
      multiple={false}
      disabled={disabled}
      inputProps={{ accept: exts.join(',') }}
      validator={file =>
        isAccepted(file.name)
          ? null
          : { code: 'file-invalid-type', message: file.name }
      }
      onDrop={([file]) => {
        if (file) void uploadFile(file).then(path => onFile(path, file));
      }}
      onReject={() =>
        toast(
          t('Choose a {{types}} file.', {
            types: extensions.map(e => e.toUpperCase()).join(' / '),
          }),
          { tone: 'error' },
        )
      }
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-line-strong px-4 py-6 text-center outline-none transition-colors',
        'hover:border-primary hover:bg-primary-soft/40 focus-visible:ring-2 focus-visible:ring-primary/50',
        'data-[accept]:border-primary data-[accept]:bg-primary-soft data-[reject]:border-danger data-[reject]:bg-danger-soft',
        'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
        className,
      )}
      classNames={{
        inner: 'pointer-events-none flex flex-col items-center gap-1',
      }}
    >
      <Upload className="size-6 text-primary" />
      <span className="text-[14px] font-semibold">
        {title ?? t('Drop a file here or click to browse')}
      </span>
      <span className="text-[12px] text-ink-muted">
        {description ?? exts.join(', ')}
      </span>
    </Dropzone>
  );
}
