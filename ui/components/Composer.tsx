'use client';

import { useRouter } from 'next/navigation';
import { useState, type KeyboardEvent } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import ModePicker from './ModePicker';
import { useSearch } from '@/lib/search';

/** The home-screen composer: question, focus mode, and the Search action. */
export default function Composer() {
  const router = useRouter();
  const { mode, setMode, run, status } = useSearch();
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);

  const submit = () => {
    const text = value.trim();
    if (!text) return;
    run(text, mode.id);
    router.push('/search');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div className="relative rounded-[3px] border border-line-2 bg-surface shadow-[0_1px_0_var(--line)]">
      {focused ? (
        <span className="absolute inset-x-0 -top-px h-[2px] origin-left animate-sweep bg-accent" />
      ) : null}

      <TextareaAutosize
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        minRows={3}
        aria-label="Ask a research question"
        placeholder="Ask anything — or paste a question, a claim to check, a topic to map"
        className="block w-full resize-none border-0 bg-transparent px-5 pb-[6px] pt-5 text-[18px] leading-[1.5] outline-none"
      />

      <div className="flex flex-wrap items-center gap-[6px] border-t border-line py-[10px] pl-4 pr-[14px]">
        <ModePicker mode={mode} onPick={setMode} />

        <span className="inline-flex h-[29px] items-center gap-[6px] px-[9px] text-[11.5px] text-ink-3">
          <span
            className={`h-[5px] w-[5px] rounded-full ${status === 'open' ? 'bg-good' : 'bg-line-2'}`}
          />
          {status === 'open' ? `${mode.label} · live index` : 'Backend offline'}
        </span>

        <button
          onClick={submit}
          disabled={!value.trim()}
          className="ml-auto inline-flex h-[33px] cursor-pointer items-center gap-[9px] rounded-[2px] border-0 bg-ink px-[15px] text-[13px] font-medium text-bg transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-ink"
        >
          Search
          <span className="font-mono text-[11px] opacity-60">⏎</span>
        </button>
      </div>

      {focused ? (
        <div className="absolute inset-x-0 top-full flex animate-fade-in gap-[18px] px-4 py-[9px] font-mono text-[10.5px] tracking-[0.04em] text-ink-3">
          <span>⏎ search</span>
          <span>⇧⏎ new line</span>
          <span>esc closes the mode list</span>
        </div>
      ) : null}
    </div>
  );
}
