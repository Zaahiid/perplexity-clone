'use client';

import { useState, type KeyboardEvent } from 'react';

/** The docked "Ask a follow-up" bar under a finished answer. */
export default function FollowUpBar({
  modeLabel,
  onAsk,
}: {
  modeLabel: string;
  onAsk: (q: string) => void;
}) {
  const [value, setValue] = useState('');

  const submit = () => {
    const text = value.trim();
    if (!text) return;
    onAsk(text);
    setValue('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div className="pointer-events-none fixed bottom-0 left-[252px] right-0 z-[35] bg-gradient-to-t from-bg from-[62%] to-transparent px-12 pb-[22px] pt-4 max-lg:left-[62px] max-md:bottom-[60px] max-md:left-0 max-md:px-4">
      <div className="pointer-events-auto mx-auto max-w-[730px]">
        <div className="flex items-center gap-[10px] rounded-[3px] border border-line-2 bg-surface py-[7px] pl-[15px] pr-2 shadow-[0_10px_30px_-18px_rgba(26,24,21,.35)]">
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Ask a follow-up"
            placeholder="Ask a follow-up…"
            className="h-[30px] min-w-0 flex-1 border-0 bg-transparent text-[14px] outline-none"
          />
          <span className="font-mono text-[10px] text-ink-3 max-md:hidden">{modeLabel}</span>
          <button
            onClick={submit}
            disabled={!value.trim()}
            className="h-[30px] cursor-pointer rounded-[2px] border-0 bg-ink px-[13px] text-[12.5px] font-medium text-bg transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-ink"
          >
            Ask
          </button>
        </div>
      </div>
    </div>
  );
}
