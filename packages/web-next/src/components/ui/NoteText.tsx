import Markdown from 'react-markdown';

import remarkGfm from 'remark-gfm';

import { cn } from './cn';
import { ExternalLink } from './ExternalLink';

/**
 * Renders notes as Markdown like desktop's Notes component: GitHub-flavoured
 * Markdown, single line breaks kept (remark-breaks), links open in a new tab.
 */
export function NoteText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'text-[13px] leading-relaxed break-words [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-line [&_blockquote]:pl-2 [&_code]:rounded [&_code]:bg-band [&_code]:px-1 [&_h1]:text-[15px] [&_h1]:font-bold [&_h2]:font-bold [&_h3]:font-semibold [&_li]:ml-4 [&_ol]:list-decimal [&_p]:my-1 [&_table]:text-[12px] [&_td]:border [&_td]:border-line [&_td]:px-1 [&_th]:border [&_th]:border-line [&_th]:px-1 [&_ul]:list-disc',
        className,
      )}
    >
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <ExternalLink href={href ?? ''}>{children}</ExternalLink>
          ),
        }}
      >
        {keepLineBreaks(text)}
      </Markdown>
    </div>
  );
}

/** Single newlines become hard breaks (two trailing spaces), outside code fences. */
function keepLineBreaks(text: string) {
  let inFence = false;
  return text
    .split('\n')
    .map(line => {
      if (/^\s*```/.test(line)) inFence = !inFence;
      return inFence || line.trim() === '' ? line : `${line}  `;
    })
    .join('\n');
}
