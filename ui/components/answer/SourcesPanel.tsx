'use client';

import { groupSources } from '@/lib/sources';
import type { DisplaySource } from '@/lib/types';

export default function SourcesPanel({
  sources,
  searching,
  open,
  onToggle,
}: {
  sources: DisplaySource[];
  searching: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  if (!open) {
    return (
      <button
        onClick={onToggle}
        className="w-[46px] flex-none cursor-pointer border-0 border-l border-line bg-sunk pt-[26px] transition-colors hover:bg-bg-2 max-lg:hidden"
      >
        <span className="label-mono [writing-mode:vertical-rl]">Sources {sources.length}</span>
      </button>
    );
  }

  return (
    <aside className="w-[342px] flex-none animate-slide-l border-l border-line bg-sunk px-[22px] pb-[60px] pt-[26px] max-lg:hidden">
      <div className="mb-[6px] flex items-baseline gap-2 border-b border-line-2 pb-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-2">Sources</span>
        <span className="font-mono text-[10px] text-ink-3">{sources.length}</span>
        <button
          onClick={onToggle}
          title="Collapse panel"
          className="ml-auto cursor-pointer border-0 bg-transparent font-mono text-[11px] text-ink-3 hover:text-ink"
        >
          →|
        </button>
      </div>

      <SourceGroups sources={sources} />

      {searching ? (
        <div className="animate-breathe pt-4 font-mono text-[10.5px] text-ink-3">reading…</div>
      ) : null}

      {!searching && sources.length === 0 ? (
        <p className="pt-4 text-[12.5px] leading-[1.6] text-ink-3">
          No sources came back for this run.
        </p>
      ) : null}
    </aside>
  );
}

/**
 * The grouped source list. Shared by the desktop panel and the inline block
 * that replaces it below `lg`, where there is no room for a side panel.
 */
export function SourceGroups({ sources }: { sources: DisplaySource[] }) {
  return (
    <>
      {groupSources(sources).map((group) => (
        <div key={group.label} className="pt-[18px]">
          <div className="mb-1 flex items-baseline gap-2">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-accent">
              {group.label}
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>

          {group.items.map((source) => (
            <SourceCard key={source.id} source={source} />
          ))}
        </div>
      ))}
    </>
  );
}

function SourceCard({ source }: { source: DisplaySource }) {
  return (
    <div className="animate-rise-in border-b border-line py-[13px]">
      <div className="mb-[7px] flex items-center gap-2">
        <span className="flex h-4 w-4 flex-none items-center justify-center rounded-[2px] border border-line bg-bg-2 font-mono text-[8.5px] font-medium text-ink-2">
          {source.mark}
        </span>
        <span className="truncate font-mono text-[10.5px] text-ink-2">{source.domain}</span>
      </div>

      <a
        href={source.url || undefined}
        target="_blank"
        rel="noreferrer noopener"
        className="mb-[6px] block font-serif text-[14px] leading-[1.4] text-ink text-pretty no-underline hover:text-accent hover:no-underline"
      >
        {source.title}
      </a>

      <p className="mb-[9px] text-[11.5px] leading-[1.6] text-ink-2">{source.excerpt}</p>

      <div className="flex items-center gap-[9px]">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-3">
          {source.type}
        </span>
      </div>
    </div>
  );
}
