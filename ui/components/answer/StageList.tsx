'use client';

import { STAGES } from '@/lib/search';

/**
 * The staged progress readout. Each stage advances on a real WebSocket frame,
 * so nothing here is on a timer and there are no fabricated percentages.
 */
export default function StageList({ stage, notes }: { stage: number; notes: string[] }) {
  return (
    <div className="animate-fade-in border-t border-ink pt-4">
      <div className="label-mono mb-[6px]">Researching</div>

      {STAGES.map((item, i) => {
        const done = i < stage;
        const active = i === stage;

        return (
          <div
            key={item.key}
            className="flex items-start gap-[11px] py-[9px] transition-opacity duration-300"
            style={{ opacity: i <= stage ? 1 : 0.38 }}
          >
            <span
              className={`mt-[6px] h-[6px] w-[6px] flex-none rounded-full ${
                done ? 'bg-good' : active ? 'animate-breathe bg-accent' : 'bg-line-2'
              }`}
            />
            <span className="flex-1">
              <span className="block text-[14.5px]">{item.label}</span>
              {i <= stage ? (
                <span className="mt-[3px] block font-mono text-[10.5px] text-ink-3">{notes[i]}</span>
              ) : null}
            </span>
            <span className="pt-[2px] font-mono text-[10px] text-ink-3">
              {String(i + 1).padStart(2, '0')}
            </span>
          </div>
        );
      })}

      <div className="mt-[26px] flex flex-col gap-[11px]">
        <div className="shimmer-bar w-full" />
        <div className="shimmer-bar w-[92%]" />
        <div className="shimmer-bar w-[64%]" />
      </div>
    </div>
  );
}
