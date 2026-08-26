'use client';

import { useEffect, useRef, useState } from 'react';
import { FOCUS_MODES, type FocusMode } from '@/lib/focusModes';

/**
 * The composer's focus-mode dropdown. Occupies the slot the design gave to
 * Quick / Deep Research; the options are the modes the backend can route.
 */
export default function ModePicker({
  mode,
  onPick,
  compact = false,
}: {
  mode: FocusMode;
  onPick: (id: string) => void;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex h-[29px] cursor-pointer items-center gap-[7px] rounded-[2px] border border-line-2 bg-bg px-[10px] text-[12px] font-medium text-ink transition-colors hover:border-ink-3"
      >
        <span className="h-[5px] w-[5px] rounded-[1px] bg-accent" />
        {mode.label}
        <span className="text-[9px] text-ink-3">▾</span>
      </button>

      {open ? (
        <div
          role="listbox"
          className={`absolute left-0 z-[60] w-[290px] animate-rise-in rounded-[3px] border border-line-2 bg-surface p-[6px] shadow-[0_18px_44px_-20px_rgba(26,24,21,.45)] ${
            compact ? 'top-9' : 'bottom-9'
          }`}
        >
          {FOCUS_MODES.map((option) => (
            <button
              key={option.id}
              type="button"
              role="option"
              aria-selected={option.id === mode.id}
              onClick={() => {
                onPick(option.id);
                setOpen(false);
              }}
              className="block w-full cursor-pointer rounded-[2px] border-0 bg-transparent px-[10px] py-[9px] text-left transition-colors hover:bg-bg-2"
            >
              <span className="flex items-baseline gap-2 text-[13px] font-medium">
                {option.label}
                <span className="font-mono text-[10px] font-normal text-ink-3">{option.timing}</span>
                {option.id === mode.id ? (
                  <span className="ml-auto font-mono text-[10px] font-normal text-accent">current</span>
                ) : null}
              </span>
              <span className="mt-[2px] block text-[12px] leading-[1.5] text-ink-2">
                {option.description}
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
