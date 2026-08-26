'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  clearHistory,
  deleteEntry,
  groupHistory,
  loadHistory,
  stampFor,
  type HistoryEntry,
} from '@/lib/history';
import { useSearch } from '@/lib/search';
import { useToast } from '@/lib/toast';

export default function HistoryScreen() {
  const router = useRouter();
  const { run, mode } = useSearch();
  const { notify } = useToast();

  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const sync = () => setEntries(loadHistory());
    sync();
    window.addEventListener('cairn:history', sync);
    return () => window.removeEventListener('cairn:history', sync);
  }, []);

  const groups = useMemo(() => {
    const needle = filter.trim().toLowerCase();
    const matching = needle
      ? entries.filter((e) => e.q.toLowerCase().includes(needle))
      : entries;
    return groupHistory(matching);
  }, [entries, filter]);

  const open = (q: string) => {
    run(q, mode.id);
    router.push('/search');
  };

  const wipe = () => {
    clearHistory();
    notify('History cleared');
  };

  return (
    <section className="flex-1 animate-fade-in px-12 pb-[90px] pt-[52px] max-md:px-4">
      <div className="mx-auto max-w-[860px]">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="label-mono mb-[10px] text-[10.5px] tracking-[0.2em]">
              Everything you have asked
            </div>
            <h1 className="font-serif text-[36px] font-normal leading-[1.05] tracking-[-0.016em]">
              History
            </h1>
          </div>

          <div className="flex gap-2">
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search history…"
              aria-label="Search history"
              className="h-[33px] w-[210px] rounded-[2px] border border-line-2 bg-surface px-[11px] text-[12.5px] outline-none max-md:w-[150px]"
            />
            <button
              onClick={wipe}
              disabled={entries.length === 0}
              className="h-[33px] cursor-pointer rounded-[2px] border border-line bg-transparent px-[13px] text-[12.5px] text-ink-2 transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink-2"
            >
              Clear history
            </button>
          </div>
        </div>

        {/* Stored in this browser only — there is no history endpoint to sync to. */}
        <p className="mb-2 font-mono text-[10px] text-ink-3">
          Kept in this browser. Deleting is immediate and permanent.
        </p>

        {groups.length > 0 ? (
          groups.map((group) => (
            <div key={group.label} className="pt-[22px]">
              <div className="flex items-baseline gap-[10px] border-b border-ink pb-[9px]">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-2">
                  {group.label}
                </span>
                <span className="font-mono text-[10px] text-ink-3">{group.count}</span>
              </div>

              {group.items.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-4 border-b border-line px-1 py-[13px] transition-colors hover:bg-sunk"
                >
                  <span className="w-11 flex-none font-mono text-[10px] text-ink-3">
                    {stampFor(entry)}
                  </span>
                  <button
                    onClick={() => open(entry.q)}
                    className="min-w-0 flex-1 cursor-pointer truncate border-0 bg-transparent p-0 text-left text-[15px] leading-[1.4] text-ink transition-colors hover:text-accent"
                  >
                    {entry.q}
                  </button>
                  <span className="flex-none font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-3 max-md:hidden">
                    {entry.mode}
                  </span>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="flex-none cursor-pointer border-0 bg-transparent p-0 font-mono text-[10px] text-ink-3 transition-colors hover:text-accent"
                  >
                    delete
                  </button>
                </div>
              ))}
            </div>
          ))
        ) : (
          <div className="animate-fade-in border-t border-ink py-[60px] text-center">
            <div className="mx-auto mb-5 h-[26px] w-[26px] rounded-[2px] border border-line-2" />
            <h2 className="mb-2 font-serif text-[22px] font-normal leading-[1.3]">
              {filter ? 'Nothing matches that' : 'No history yet'}
            </h2>
            <p className="mx-auto mb-5 max-w-[44ch] text-[13.5px] leading-[1.7] text-ink-2">
              {filter
                ? 'Try a shorter phrase, or clear the filter to see everything.'
                : 'Searches appear here the moment you run them, grouped by day. Nothing leaves this browser, and you can delete any entry.'}
            </p>
            {!filter ? (
              <button onClick={() => router.push('/')} className="btn-primary h-[34px]">
                Start your first search
              </button>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
