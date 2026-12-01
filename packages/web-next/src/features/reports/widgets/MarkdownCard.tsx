import Markdown from 'react-markdown';

import type { MarkdownWidget } from '@actual-app/core/types/models';
import remarkGfm from 'remark-gfm';

import { cn } from '#components/ui/cn';

export function MarkdownCard({ meta }: { meta: MarkdownWidget['meta'] }) {
  return (
    <div
      className={cn(
        'prose-sm h-full overflow-y-auto text-[13px] leading-relaxed [&_a]:text-primary [&_a]:underline [&_h1]:text-lg [&_h1]:font-bold [&_h2]:font-bold [&_li]:ml-4 [&_ol]:list-decimal [&_p]:my-1.5 [&_ul]:list-disc',
        meta.text_align === 'center' && 'text-center',
        meta.text_align === 'right' && 'text-right',
      )}
    >
      <Markdown remarkPlugins={[remarkGfm]}>{meta.content}</Markdown>
    </div>
  );
}
