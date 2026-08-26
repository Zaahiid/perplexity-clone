'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CitationPopover, { type CitePosition } from './CitationPopover';
import FollowUpBar from './FollowUpBar';
import FollowUps from './FollowUps';
import Markdown from './Markdown';
import SourcesPanel, { SourceGroups } from './SourcesPanel';
import StageList from './StageList';
import { getSuggestions } from '@/lib/api';
import { useSearch } from '@/lib/search';
import { domainCount } from '@/lib/sources';
import { useToast } from '@/lib/toast';

/** Blocks that must not be treated as the lede paragraph. */
const NON_PARAGRAPH = /^\s*(#{1,6}\s|[-*+]\s|\d+\.\s|>|\||```)/;

/** Split the answer into a lede paragraph and the remaining markdown. */
function splitLede(body: string): [string, string] {
  const trimmed = body.trimStart();
  const breakAt = trimmed.indexOf('\n\n');
  if (breakAt === -1) return NON_PARAGRAPH.test(trimmed) ? ['', trimmed] : [trimmed, ''];

  const first = trimmed.slice(0, breakAt).trim();
  if (NON_PARAGRAPH.test(first)) return ['', trimmed];
  return [first, trimmed.slice(breakAt + 2)];
}

export default function AnswerScreen() {
  const { phase, query, mode, answer, sources, stage, stageNotes, error, retry, run } = useSearch();
  const { notify } = useToast();

  const [panelOpen, setPanelOpen] = useState(true);
  const [cite, setCite] = useState<CitePosition | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const streaming = phase === 'searching' && answer.length > 0;
  const complete = phase === 'answer';
  const showArticle = streaming || complete;

  // Suggestions are stamped with the answer they belong to, so "still loading"
  // is derived from the stamp rather than tracked in a second state variable.
  const answerKey = complete ? `${query}::${answer.length}` : '';
  const [fetched, setFetched] = useState<{ key: string; items: string[] } | null>(null);
  const suggestions = fetched?.key === answerKey ? fetched.items : [];
  const loadingSuggestions = complete && fetched?.key !== answerKey;

  // --- citation hover ------------------------------------------------------
  const onCiteEnter = useCallback(
    (id: string, el: HTMLElement) => {
      clearTimeout(hideTimerRef.current);
      const source = sources.find((s) => s.id === id);
      if (!source) return;

      const rect = el.getBoundingClientRect();
      const below = rect.bottom + 230 < window.innerHeight;
      setCite({
        source,
        x: Math.min(Math.round(rect.left - 12), window.innerWidth - 350),
        y: below ? Math.round(rect.bottom + 8) : Math.round(rect.top - 8),
        below,
      });
    },
    [sources],
  );

  const onCiteLeave = useCallback(() => {
    hideTimerRef.current = setTimeout(() => setCite(null), 140);
  }, []);

  const holdCite = useCallback(() => clearTimeout(hideTimerRef.current), []);

  useEffect(() => () => clearTimeout(hideTimerRef.current), []);

  const handlers = useMemo(
    () => ({ onEnter: onCiteEnter, onLeave: onCiteLeave }),
    [onCiteEnter, onCiteLeave],
  );

  // --- follow-up suggestions ----------------------------------------------
  useEffect(() => {
    if (!complete || !answer) return;

    let cancelled = false;

    getSuggestions([
      { role: 'user', content: query },
      { role: 'assistant', content: answer },
    ])
      .then((items) => {
        if (!cancelled) setFetched({ key: answerKey, items });
      })
      .catch(() => {
        // Suggestions are an enhancement — a failure just leaves the list empty.
        if (!cancelled) setFetched({ key: answerKey, items: [] });
      });

    return () => {
      cancelled = true;
    };
  }, [complete, answer, query, answerKey]);

  const copyAnswer = async () => {
    try {
      const refs = sources.map((s) => `[${s.mark}] ${s.title} — ${s.url}`).join('\n');
      await navigator.clipboard.writeText(`# ${query}\n\n${answer}\n\n## Sources\n${refs}`);
      notify('Answer and sources copied');
    } catch {
      notify('Clipboard is blocked in this browser');
    }
  };

  const [lede, rest] = splitLede(answer);

  return (
    <section className="flex min-h-[calc(100vh-56px)] flex-1 items-stretch">
      <div className="min-w-0 flex-1 animate-fade-in px-12 pb-[140px] pt-11 max-md:px-4 max-md:pb-24">
        <div className="mx-auto max-w-[730px]">
          <div className="mb-[14px] flex flex-wrap items-center gap-[10px]">
            <span className="inline-flex items-center gap-[6px] font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
              <span className="h-[5px] w-[5px] rounded-[1px] bg-accent" />
              {mode.label}
            </span>
            {sources.length > 0 ? (
              <span className="font-mono text-[10px] tracking-[0.06em] text-ink-3">
                {sources.length} sources · {domainCount(sources)} domains
              </span>
            ) : null}
          </div>

          <h1 className="mb-[30px] font-serif text-[34px] font-normal leading-[1.22] tracking-[-0.012em] text-pretty max-md:text-[26px]">
            {query || 'New research'}
          </h1>

          {phase === 'searching' && !answer ? (
            <StageList stage={stage} notes={stageNotes} />
          ) : null}

          {phase === 'error' ? (
            <div className="animate-fade-in border-t border-accent pt-[22px]">
              <div className="label-mono-accent mb-[10px]">Search failed</div>
              <h2 className="mb-2 font-serif text-[21px] font-normal leading-[1.3]">
                We could not complete this search
              </h2>
              <p className="mb-[18px] max-w-[58ch] text-[14px] leading-[1.65] text-ink-2">{error}</p>
              <div className="flex gap-2">
                <button onClick={retry} className="btn-primary h-[34px]">
                  Try again
                </button>
              </div>
            </div>
          ) : null}

          {showArticle ? (
            <article className="animate-rise-in">
              {lede ? (
                <div className="mb-[34px] border-t border-ink pt-[15px]">
                  <div className="label-mono mb-[11px]">Short answer</div>
                  <div className="font-serif text-[20px] leading-[1.62] tracking-[0.002em] text-pretty [&>p]:m-0 [&>p]:max-w-none [&>p]:font-serif [&>p]:text-[20px] [&>p]:leading-[1.62]">
                    <Markdown body={lede} sources={sources} handlers={handlers} />
                  </div>
                </div>
              ) : null}

              {rest ? <Markdown body={rest} sources={sources} handlers={handlers} /> : null}

              {streaming ? (
                <span className="ml-1 inline-block h-[15px] w-[7px] animate-breathe bg-accent align-middle" />
              ) : null}

              {complete ? (
                <>
                  <div className="mb-10 mt-6 flex flex-wrap items-center gap-2 border-y border-line py-[14px]">
                    <button onClick={copyAnswer} className="btn-outline h-[31px]">
                      Copy answer
                    </button>
                    <button
                      onClick={() => setPanelOpen((v) => !v)}
                      className="btn-ghost max-lg:hidden"
                    >
                      {panelOpen ? 'Hide sources' : 'Show sources'}
                    </button>
                    <span className="ml-auto font-mono text-[10px] text-ink-3">
                      Synthesis · not a source
                    </span>
                  </div>

                  {/* Below `lg` the side panel is gone, so sources move inline. */}
                  {sources.length > 0 ? (
                    <section className="mb-10 lg:hidden">
                      <div className="label-mono section-rule">Sources {sources.length}</div>
                      <SourceGroups sources={sources} />
                    </section>
                  ) : null}

                  <FollowUps
                    items={suggestions}
                    loading={loadingSuggestions}
                    onAsk={(q) => run(q, mode.id)}
                  />
                </>
              ) : null}
            </article>
          ) : null}
        </div>

        {complete ? <FollowUpBar modeLabel={mode.label} onAsk={(q) => run(q, mode.id)} /> : null}
      </div>

      <SourcesPanel
        sources={sources}
        searching={phase === 'searching'}
        open={panelOpen}
        onToggle={() => setPanelOpen((v) => !v)}
      />

      {cite ? <CitationPopover cite={cite} onHold={holdCite} onRelease={onCiteLeave} /> : null}
    </section>
  );
}
