/**
 * Wire types for the FutureSearch backend. These mirror the reference app's
 * WebSocket protocol exactly (src/websocket/messageHandler.ts) so the UI can
 * be pointed at a real backend without changing a line here.
 */

/** A LangChain `Document` as it arrives over the `sources` frame. */
export type SourceDocument = {
  pageContent: string;
  metadata: {
    title?: string;
    url?: string;
    [key: string]: unknown;
  };
};

/** Client -> server. `history` is the reference app's tuple format. */
export type OutboundMessage = {
  type: 'message';
  content: string;
  focusMode: string;
  history: Array<['human' | 'assistant', string]>;
};

/** Server -> client. */
export type InboundMessage =
  | { type: 'sources'; data: SourceDocument[]; messageId: string }
  | { type: 'message'; data: string; messageId: string }
  | { type: 'messageEnd'; messageId: string }
  | { type: 'error'; data: string };

export type ChatTurn = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: SourceDocument[];
  createdAt: number;
};

/** Where a run is in the WebSocket lifecycle. Drives the staged progress UI. */
export type SearchPhase = 'idle' | 'searching' | 'answer' | 'error';

/** A source decorated for display — numbering, domain, relevance. */
export type DisplaySource = {
  id: string;
  mark: string;
  domain: string;
  title: string;
  excerpt: string;
  url: string;
  /** Group heading in the sources panel. Derived from the domain. */
  group: string;
  /** Coarse source-type label, derived from the domain. */
  type: string;
};
