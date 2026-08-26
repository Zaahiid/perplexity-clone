'use client';

import { useEffect, useRef, useState } from 'react';

export type SocketStatus = 'connecting' | 'open' | 'closed';

/**
 * A single shared WebSocket to the backend, with backoff reconnect.
 *
 * The connection is deliberately thin: it owns the socket and its status,
 * nothing about search. `useSearch` layers the protocol on top.
 */
export function useSocket(url: string) {
  const [status, setStatus] = useState<SocketStatus>('connecting');
  const socketRef = useRef<WebSocket | null>(null);
  const attemptRef = useRef(0);
  const closedByUsRef = useRef(false);

  useEffect(() => {
    closedByUsRef.current = false;
    let retryTimer: ReturnType<typeof setTimeout>;

    const connect = () => {
      setStatus('connecting');

      let ws: WebSocket;
      try {
        ws = new WebSocket(url);
      } catch {
        setStatus('closed');
        return;
      }
      socketRef.current = ws;

      ws.onopen = () => {
        attemptRef.current = 0;
        setStatus('open');
      };

      ws.onclose = () => {
        setStatus('closed');
        if (closedByUsRef.current) return;
        // 1s, 2s, 4s … capped at 10s.
        const delay = Math.min(1000 * 2 ** attemptRef.current, 10_000);
        attemptRef.current += 1;
        retryTimer = setTimeout(connect, delay);
      };

      // onerror always precedes onclose; let onclose own the retry.
      ws.onerror = () => ws.close();
    };

    connect();

    return () => {
      closedByUsRef.current = true;
      clearTimeout(retryTimer);
      socketRef.current?.close();
      socketRef.current = null;
    };
  }, [url]);

  return { socketRef, status };
}
