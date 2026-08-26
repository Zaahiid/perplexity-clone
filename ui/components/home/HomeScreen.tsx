'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Composer from '@/components/Composer';
import { CURATED, TRENDING } from './starters';
import { loadHistory, stampFor, type HistoryEntry } from '@/lib/history';
import { useSearch } from '@/lib/search';

export default function HomeScreen() {
  const router = useRouter();
  const { run, mode } = useSearch();
  const [recent, setRecent] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    const sync = () => setRecent(loadHistory().slice(0, 3));
    sync();
    window.addEventListener('cairn:history', sync);
    return () => window.removeEventListener('cairn:history', sync);
  }, []);

  const ask = (q: string) => {
    run(q, mode.id);
    router.push('/search');
  };

  return (
    <section className="flex-1 animate-fade-in px-[46px] pb-[60px] pt-[66px] max-md:px-4 max-md:pt-9">
      <div className="mx-auto grid max-w-[1120px] grid-cols-[minmax(0,1fr)_268px] items-start gap-16 max-xl:grid-cols-1 max-xl:gap-12">
        <div className="min-w-0">
          <div className="label-mono-accent mb-[22px] tracking-[0.2em]">
            Your intelligent research desk
          </div>
          <h1 className="mb-[14px] max-w-[15ch] font-serif text-[58px] font-normal leading-[1.02] tracking-[-0.018em] max-md:text-[38px]">
            Ask better questions.
          </h1>
          <p className="mb-10 max-w-[52ch] text-[16.5px] leading-[1.6] text-ink-2 text-pretty">
            Search the web, understand complex topics, and build knowledge from sources you can
            check.
          </p>

          <Composer />

          <div className="mt-[78px] flex items-baseline justify-between border-b border-ink pb-[13px] max-md:mt-14">
            <h2 className="text-[13px] font-medium tracking-[0.01em]">
              Start from a question worth asking
            </h2>
            <span className="label-mono tracking-[0.14em]">Curated</span>
          </div>

          <div>
            {CURATED.map((item, i) => (
              <button
                key={item.q}
                onClick={() => ask(item.q)}
                className="row-rule grid grid-cols-[34px_minmax(0,1fr)_auto] items-baseline gap-[18px] px-[6px] py-[19px] max-md:grid-cols-[24px_minmax(0,1fr)]"
              >
                <span className="font-mono text-[10.5px] text-ink-3">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>
                  <span className="block font-serif text-[19px] leading-[1.35]">{item.title}</span>
                  <span className="mt-[5px] block max-w-[60ch] text-[12.5px] leading-[1.6] text-ink-2">
                    {item.blurb}
                  </span>
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-3 max-md:hidden">
                  {item.subject}
                </span>
              </button>
            ))}
          </div>
        </div>

        <aside className="min-w-0 pt-[6px]">
          <div className="label-mono section-rule">Trending now</div>
          <div className="flex flex-col">
            {TRENDING.map((item) => (
              <button
                key={item.n}
                onClick={() => ask(item.q)}
                className="row-rule flex items-start gap-[10px] px-1 py-3 text-[13px] leading-[1.45] text-ink-2 hover:text-ink"
              >
                <span className="pt-[2px] font-mono text-[10px] text-ink-3">{item.n}</span>
                <span className="flex-1 text-pretty">{item.q}</span>
              </button>
            ))}
          </div>

          <div className="label-mono section-rule pt-[30px]">Pick up where you left off</div>
          {recent.length === 0 ? (
            <p className="border-b border-line px-1 py-4 text-[12.5px] leading-[1.6] text-ink-3">
              Nothing yet. Your last few searches will sit here.
            </p>
          ) : (
            recent.map((entry) => (
              <button
                key={entry.id}
                onClick={() => ask(entry.q)}
                className="row-rule block px-1 py-[14px]"
              >
                <span className="block font-serif text-[15px] leading-[1.3]">{entry.q}</span>
                <span className="mt-[5px] block font-mono text-[10px] text-ink-3">
                  {entry.mode} · {stampFor(entry)}
                </span>
              </button>
            ))
          )}
        </aside>
      </div>
    </section>
  );
}
