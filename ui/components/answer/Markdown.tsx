'use client';

import MarkdownToJsx from 'markdown-to-jsx';
import { Children, cloneElement, isValidElement, type ReactNode } from 'react';
import type { DisplaySource } from '@/lib/types';

export type CiteHandlers = {
  onEnter: (id: string, el: HTMLElement) => void;
  onLeave: () => void;
};

/**
 * The backend's prompt emits citations as `[3]` in the markdown body. We walk
 * the rendered text nodes and swap those tokens for interactive chips rather
 * than pre-processing the markdown, so link syntax like `[label](url)` and
 * fenced code are left completely alone.
 */
function withCitations(
  children: ReactNode,
  sources: DisplaySource[],
  handlers: CiteHandlers,
): ReactNode {
  return Children.map(children, (child, childIndex) => {
    if (typeof child === 'string') {
      const parts = child.split(/\[(\d+)\]/g);
      if (parts.length === 1) return child;

      // split() with one capture group alternates: text, number, text, …
      return parts.map((part, i) => {
        if (i % 2 === 0) return part;

        const source = sources[Number(part) - 1];
        if (!source) return `[${part}]`;

        return (
          <button
            key={`${childIndex}-${i}`}
            type="button"
            className="cite-chip"
            aria-label={`Source ${part}: ${source.title}`}
            onMouseEnter={(e) => handlers.onEnter(source.id, e.currentTarget)}
            onMouseLeave={handlers.onLeave}
            onFocus={(e) => handlers.onEnter(source.id, e.currentTarget)}
            onBlur={handlers.onLeave}
            onClick={(e) => handlers.onEnter(source.id, e.currentTarget)}
          >
            {part}
          </button>
        );
      });
    }

    if (isValidElement<{ children?: ReactNode }>(child) && child.props.children) {
      return cloneElement(child, {
        children: withCitations(child.props.children, sources, handlers),
      });
    }

    return child;
  });
}

/** Renders answer markdown with the design's typographic scale. */
export default function Markdown({
  body,
  sources,
  handlers,
}: {
  body: string;
  sources: DisplaySource[];
  handlers: CiteHandlers;
}) {
  const cited = (children: ReactNode) => withCitations(children, sources, handlers);

  return (
    <MarkdownToJsx
      options={{
        forceBlock: true,
        overrides: {
          h1: {
            props: {
              className:
                'mb-3 mt-8 font-serif text-[26px] font-normal leading-[1.3] tracking-[-0.008em]',
            },
          },
          h2: {
            props: {
              className:
                'mb-3 mt-8 font-serif text-[24px] font-normal leading-[1.3] tracking-[-0.008em]',
            },
          },
          h3: {
            props: { className: 'mb-2 mt-6 font-serif text-[20px] font-normal leading-[1.3]' },
          },
          p: {
            component: ({ children, ...rest }: { children?: ReactNode }) => (
              <p
                {...rest}
                className="mb-4 max-w-[66ch] text-[15.5px] leading-[1.75] text-ink text-pretty"
              >
                {cited(children)}
              </p>
            ),
          },
          /* Unordered lists get the design's square accent bullet; ordered
             lists keep their numbers, which carry meaning. */
          ul: {
            props: {
              className:
                'mb-[26px] flex max-w-[66ch] list-[square] flex-col gap-[13px] pl-[22px] marker:text-accent',
            },
          },
          ol: {
            props: {
              className:
                'mb-[26px] flex max-w-[66ch] list-decimal flex-col gap-[13px] pl-[22px] marker:font-mono marker:text-[12px] marker:text-ink-3',
            },
          },
          li: {
            component: ({ children, ...rest }: { children?: ReactNode }) => (
              <li {...rest} className="text-[15px] leading-[1.7]">
                {cited(children)}
              </li>
            ),
          },
          blockquote: {
            component: ({ children, ...rest }: { children?: ReactNode }) => (
              <blockquote
                {...rest}
                className="mb-3 border-l border-line-2 pl-[22px] font-serif text-[17.5px] italic leading-[1.6] [&>p]:font-serif [&>p]:text-[17.5px] [&>p]:italic"
              >
                {cited(children)}
              </blockquote>
            ),
          },
          table: {
            props: {
              className: 'mb-[10px] w-full border-collapse text-[13px]',
            },
          },
          thead: { props: { className: 'bg-sunk' } },
          th: {
            props: {
              className:
                'border-b border-line px-[14px] py-[10px] text-left font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink-3',
            },
          },
          td: {
            component: ({ children, ...rest }: { children?: ReactNode }) => (
              <td {...rest} className="border-b border-line px-[14px] py-[11px] align-top">
                {cited(children)}
              </td>
            ),
          },
          a: {
            props: {
              target: '_blank',
              rel: 'noreferrer noopener',
              className: 'text-accent underline underline-offset-2',
            },
          },
          code: {
            props: {
              className: 'rounded-[2px] bg-bg-2 px-1 py-[1px] font-mono text-[12.5px]',
            },
          },
          pre: {
            props: {
              className:
                'mb-5 max-w-full overflow-x-auto rounded-[2px] border border-line bg-sunk p-4 font-mono text-[12.5px] leading-[1.6]',
            },
          },
          hr: { props: { className: 'my-8 border-0 border-t border-line' } },
        },
      }}
    >
      {body}
    </MarkdownToJsx>
  );
}
