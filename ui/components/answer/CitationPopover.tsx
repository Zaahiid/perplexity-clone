'use client';

import type { DisplaySource } from '@/lib/types';

export type CitePosition = { source: DisplaySource; x: number; y: number; below: boolean };

/** Hover preview for an inline citation. Positioned against the chip's rect. */
export default function CitationPopover({
  cite,
  onHold,
  onRelease,
}: {
  cite: CitePosition;
  onHold: () => void;
  onRelease: () => void;
}) {
  const { source, x, y, below } = cite;

  return (
    <div
      className="fixed z-[90] w-[330px] animate-fade-in"
      style={
        below
          ? { left: x, top: y }
          : { left: x, bottom: Math.max(8, (typeof window !== 'undefined' ? window.innerHeight : 0) - y) }
      }
      onMouseEnter={onHold}
      onMouseLeave={onRelease}
    >
      <div className="rounded-[3px] border border-line-2 bg-surface px-[15px] pb-3 pt-[14px] shadow-[0_14px_40px_-18px_rgba(26,24,21,.4),0_2px_6px_-4px_rgba(26,24,21,.3)]">
        <div className="mb-[9px] flex items-center gap-2">
          <span className="flex h-[17px] w-[17px] items-center justify-center rounded-[2px] border border-line bg-bg-2 font-mono text-[9px] font-medium text-ink-2">
            {source.mark}
          </span>
          <span className="truncate font-mono text-[10.5px] tracking-[0.06em] text-ink-2">
            {source.domain}
          </span>
          <span className="ml-auto flex-none font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-3">
            {source.type}
          </span>
        </div>

        <div className="mb-[6px] font-serif text-[14.5px] font-medium leading-[1.35] tracking-[0.005em]">
          {source.title}
        </div>
        <p className="mb-3 text-[12.5px] leading-[1.6] text-ink-2 text-pretty">{source.excerpt}</p>

        <div className="flex items-center gap-2 border-t border-line pt-[10px]">
          <a
            href={source.url || undefined}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex h-[27px] items-center rounded-[2px] bg-ink px-[11px] text-[11.5px] font-medium text-bg no-underline hover:bg-accent hover:no-underline"
          >
            Open source
          </a>
          <span className="ml-auto font-mono text-[10px] text-ink-3">source {source.mark}</span>
        </div>
      </div>
    </div>
  );
}
