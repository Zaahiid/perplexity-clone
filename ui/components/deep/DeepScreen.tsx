'use client';

import { useRouter } from 'next/navigation';
import { STAGES, useSearch } from '@/lib/search';

/**
 * Full-page progress for focus modes that run a multi-pass agent. Shown while
 * such a run is in flight; the moment the answer starts arriving the Answer
 * screen takes over.
 */
export default function DeepScreen() {
  const router = useRouter();
  const { query, mode, stage, stageNotes, elapsed, sources, reset } = useSearch();

  const stop = () => {
    reset();
    router.push('/');
  };

  return (
    <section className="flex-1 animate-fade-in px-12 pb-20 pt-[52px] max-md:px-4">
      <div className="mx-auto max-w-[760px]">
        <div className="mb-[14px] flex items-center gap-[10px]">
          <span className="inline-flex items-center gap-[6px] font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
            <span className="h-[5px] w-[5px] animate-breathe rounded-[1px] bg-accent" />
            {mode.label} research in progress
          </span>
          <span className="font-mono text-[10px] text-ink-3">elapsed {elapsed}s</span>
          <button onClick={stop} className="btn-outline ml-auto h-7 px-[11px] text-[12px]">
            Stop
          </button>
        </div>

        <h1 className="mb-2 font-serif text-[30px] font-normal leading-[1.24] tracking-[-0.01em] text-pretty">
          {query}
        </h1>
        <p className="mb-[26px] max-w-[60ch] text-[14px] leading-[1.7] text-ink-2">
          Working through this in stages. Sources appear in the panel as they are read, and the
          answer streams in as soon as the model starts writing.
        </p>

        <div className="mb-[6px] h-[2px] overflow-hidden bg-line">
          <div
            className="h-full origin-left bg-accent transition-transform duration-500"
            style={{ transform: `scaleX(${(stage / STAGES.length).toFixed(2)})` }}
          />
        </div>
        <div className="mb-[26px] flex justify-between font-mono text-[10px] text-ink-3">
          <span>{sources.length} sources read</span>
          <span>
            no fake percentages · stage {Math.min(stage + 1, STAGES.length)} of {STAGES.length}
          </span>
        </div>

        <div className="border-t border-ink">
          {STAGES.map((item, i) => {
            const done = i < stage;
            const active = i === stage;

            return (
              <div
                key={item.key}
                className="flex items-start gap-[14px] border-b border-line py-[14px] transition-opacity duration-300"
                style={{ opacity: i <= stage ? 1 : 0.4 }}
              >
                <span
                  className={`mt-[7px] h-[7px] w-[7px] flex-none ${
                    done
                      ? 'rounded-full bg-good'
                      : active
                        ? 'animate-breathe rounded-full bg-accent'
                        : 'rounded-[1px] bg-line-2'
                  }`}
                />
                <span className="flex-1">
                  <span className="block font-serif text-[15.5px] leading-[1.4]">{item.label}</span>
                  <span className="mt-1 block font-mono text-[10.5px] text-ink-3">
                    {stageNotes[i]}
                  </span>
                </span>
                <span className="pt-1 font-mono text-[10px] text-ink-3">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
