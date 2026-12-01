import { Loader2 } from 'lucide-react';

import { useLoadingText } from '#lib/loading';

/** Desktop-client's loading screen text: opening, downloading, importing… */
export function LoadingOverlay() {
  const text = useLoadingText();
  if (text == null) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[450] flex flex-col items-center justify-center gap-3 bg-band/85 text-ink backdrop-blur-[2px]"
    >
      <Loader2 className="size-8 animate-spin text-primary" />
      {text && <p className="text-[15px] font-semibold">{text}</p>}
    </div>
  );
}
