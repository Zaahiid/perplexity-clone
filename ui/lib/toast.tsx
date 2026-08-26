'use client';

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

const ToastContext = createContext<{ notify: (message: string) => void }>({
  notify: () => {},
});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const notify = useCallback((next: string) => {
    setMessage(next);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setMessage(''), 2400);
  }, []);

  const dismiss = useCallback(() => {
    clearTimeout(timerRef.current);
    setMessage('');
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      {message ? (
        <div
          role="status"
          className="fixed bottom-7 left-1/2 z-[95] flex -translate-x-1/2 animate-rise-in items-center gap-[10px] rounded-[3px] border border-line-2 bg-surface px-[15px] py-[11px] shadow-[0_16px_40px_-20px_rgba(26,24,21,.45)]"
        >
          <span className="h-[5px] w-[5px] rounded-full bg-good" />
          <span className="text-[12.5px] text-ink">{message}</span>
          <button
            onClick={dismiss}
            aria-label="Dismiss"
            className="cursor-pointer border-0 bg-transparent pl-[6px] text-sm leading-none text-ink-3"
          >
            ×
          </button>
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
