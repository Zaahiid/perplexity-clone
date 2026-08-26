'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_MODE, findMode, type FocusMode } from './focusModes';
import { recordSearch } from './history';
import { decorateSources } from './sources';
import { useSocket, type SocketStatus } from './useSocket';
import type { DisplaySource, InboundMessage, SearchPhase, SourceDocument } from './types';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:3001';

/**
 * The four stages are the real WebSocket lifecycle, not a timer: each one
 * advances when its frame actually arrives. The design's copy called for a
 * note under each stage, so every note is filled from live counts.
 */
export const STAGES = [
  { key: 'connect', label: 'Reaching the index' },
  { key: 'dispatch', label: 'Sending your question' },
  { key: 'sources', label: 'Reading sources' },
  { key: 'writing', label: 'Preparing synthesis' },
] as const;

type Turn = { role: 'human' | 'assistant'; content: string };

type SearchState = {
  phase: SearchPhase;
  query: string;
  mode: FocusMode;
  answer: string;
  sources: DisplaySource[];
  /** Index into STAGES. Equal to STAGES.length once the answer is complete. */
  stage: number;
  stageNotes: string[];
  error: string;
  /** Seconds since the run started; drives the staged screen's elapsed clock. */
  elapsed: number;
  status: SocketStatus;
  run: (query: string, modeId?: string) => void;
  retry: () => void;
  reset: () => void;
  setMode: (modeId: string) => void;
};

const SearchContext = createContext<SearchState | null>(null);

export function SearchProvider({ children }: { children: ReactNode }) {
  const { socketRef, status } = useSocket(WS_URL);

  const [phase, setPhase] = useState<SearchPhase>('idle');
  const [query, setQuery] = useState('');
  const [mode, setModeState] = useState<FocusMode>(DEFAULT_MODE);
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState<DisplaySource[]>([]);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState('');
  const [elapsed, setElapsed] = useState(0);

  // Conversation so far, in the tuple shape the backend expects.
  const turnsRef = useRef<Turn[]>([]);
  // The backend assigns a messageId per run. We adopt the first one we see
  // after a run starts and ignore every other, so frames from an abandoned
  // run cannot bleed into the current answer.
  const activeIdRef = useRef<string | null>(null);
  const acceptingRef = useRef(false);
  const elapsedTimerRef = useRef<ReturnType<typeof setInterval>>(undefined);

  const stopClock = useCallback(() => clearInterval(elapsedTimerRef.current), []);

  useEffect(() => stopClock, [stopClock]);

  const send = useCallback(
    (text: string, focusMode: FocusMode) => {
      const socket = socketRef.current;
      if (!socket || socket.readyState !== WebSocket.OPEN) {
        setPhase('error');
        setError(
          'No connection to the research backend. Start the API server on port 3001 and this will retry on its own.',
        );
        stopClock();
        return;
      }

      turnsRef.current = [...turnsRef.current, { role: 'human', content: text }];
      socket.send(
        JSON.stringify({
          type: 'message',
          content: text,
          focusMode: focusMode.id,
          history: turnsRef.current.map((t) => [t.role, t.content]),
        }),
      );
      setStage(1);
    },
    [socketRef, stopClock],
  );

  const run = useCallback(
    (nextQuery: string, modeId?: string) => {
      const text = nextQuery.trim();
      if (!text) return;

      const nextMode = modeId ? findMode(modeId) : mode;
      activeIdRef.current = null;
      acceptingRef.current = true;

      setQuery(text);
      setModeState(nextMode);
      setPhase('searching');
      setAnswer('');
      setSources([]);
      setError('');
      setStage(0);
      setElapsed(0);

      recordSearch(text, nextMode.id);

      stopClock();
      elapsedTimerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);

      send(text, nextMode);
    },
    [mode, send, stopClock],
  );

  const retry = useCallback(() => {
    if (query) run(query, mode.id);
  }, [query, mode.id, run]);

  const reset = useCallback(() => {
    activeIdRef.current = null;
    acceptingRef.current = false;
    turnsRef.current = [];
    stopClock();
    setPhase('idle');
    setQuery('');
    setAnswer('');
    setSources([]);
    setError('');
    setStage(0);
    setElapsed(0);
  }, [stopClock]);

  const setMode = useCallback((modeId: string) => setModeState(findMode(modeId)), []);

  // Frame handling. Every branch moves the stage forward, so the progress UI
  // reflects what the backend is actually doing.
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const onMessage = (event: MessageEvent) => {
      if (!acceptingRef.current) return;

      let frame: InboundMessage;
      try {
        frame = JSON.parse(event.data as string) as InboundMessage;
      } catch {
        return;
      }

      if (frame.type !== 'error') {
        if (activeIdRef.current === null) activeIdRef.current = frame.messageId;
        else if (activeIdRef.current !== frame.messageId) return;
      }

      switch (frame.type) {
        case 'sources': {
          setSources(decorateSources((frame.data ?? []) as SourceDocument[]));
          setStage((s) => Math.max(s, 2));
          break;
        }
        case 'message': {
          setAnswer((prev) => prev + frame.data);
          setStage((s) => Math.max(s, 3));
          break;
        }
        case 'messageEnd': {
          acceptingRef.current = false;
          setStage(STAGES.length);
          setPhase('answer');
          stopClock();
          setAnswer((final) => {
            turnsRef.current = [...turnsRef.current, { role: 'assistant', content: final }];
            return final;
          });
          break;
        }
        case 'error': {
          acceptingRef.current = false;
          setError(frame.data);
          setPhase('error');
          stopClock();
          break;
        }
      }
    };

    socket.addEventListener('message', onMessage);
    return () => socket.removeEventListener('message', onMessage);
  }, [socketRef, status, stopClock]);

  const stageNotes = useMemo(
    () => [
      status === 'open' ? 'Connected to the research backend' : 'Opening a socket to the backend',
      `Focus mode: ${mode.label} · ${query ? 'question dispatched' : 'idle'}`,
      sources.length
        ? `${sources.length} results kept after relevance filtering`
        : 'Awaiting results',
      answer ? `${answer.length.toLocaleString()} characters written` : 'Structuring the answer',
    ],
    [status, mode.label, query, sources.length, answer],
  );

  const value = useMemo<SearchState>(
    () => ({
      phase,
      query,
      mode,
      answer,
      sources,
      stage,
      stageNotes,
      error,
      elapsed,
      status,
      run,
      retry,
      reset,
      setMode,
    }),
    [
      phase,
      query,
      mode,
      answer,
      sources,
      stage,
      stageNotes,
      error,
      elapsed,
      status,
      run,
      retry,
      reset,
      setMode,
    ],
  );

  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>;
}

export function useSearch() {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error('useSearch must be used inside <SearchProvider>');
  return ctx;
}
