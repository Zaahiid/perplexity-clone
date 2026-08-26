# FutureSearch

A Perplexity-style research desk. The interface is built from the **Cairn**
design handoff; the backend currently ships as a protocol-compatible stub.

## Running it

Two processes, two terminals.

```bash
# 1. API + WebSocket stub  ->  http://localhost:3001
pnpm install
pnpm dev

# 2. UI  ->  http://localhost:3100
pnpm --dir ui install
pnpm --dir ui dev
```

The UI reads `ui/.env`:

```
NEXT_PUBLIC_WS_URL=ws://localhost:3001
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## What is real and what is not

`src/app.ts` is a **stub**. It speaks the exact wire protocol the real backend
will speak, but it does no searching and calls no model — every handler in it is
marked `STUB` and is meant to be replaced wholesale.

The UI, by contrast, is wired for the real thing. Nothing in
[ui/lib/search.tsx](ui/lib/search.tsx) knows it is talking to a stub.

### Protocol

Client → server, over WebSocket:

```jsonc
{
  "type": "message",
  "content": "How close are solid-state batteries to mass production?",
  "focusMode": "webSearch",
  "history": [["human", "…"], ["assistant", "…"]]
}
```

Server → client, in order:

| Frame        | Payload                        | Effect in the UI                          |
| ------------ | ------------------------------ | ----------------------------------------- |
| `sources`    | `Document[]`                   | Fills the sources panel, advances stage 3  |
| `message`    | `string` (a chunk)             | Appends to the answer, advances stage 4    |
| `messageEnd` | —                              | Completes the run, fetches follow-ups      |
| `error`      | `string`                       | Shows the failure state with a retry       |

REST, same origin:

- `GET /api/config`, `POST /api/config` — provider, chat model, API keys
- `POST /api/suggestions` — the "Keep going" follow-up questions

## Scope

Built from the design, limited to what the backend can support:

| Screen                | State                                            |
| --------------------- | ------------------------------------------------ |
| Home                  | Composer, focus modes, curated and recent starts  |
| Answer                | Staged progress, streamed body, citations, panel  |
| Staged progress       | Full-page view for multi-pass focus modes         |
| History               | Grouped, filterable — stored in the browser       |
| Settings              | Theme, default mode, and live backend config      |

Deliberately **not** built, because the reference backend has nothing behind
them: Library, Projects, Discover, and Document research.

### Focus modes, not Quick/Deep

The design put a `Quick / Deep Research` picker in the composer. The backend
routes on `focusMode` instead, so that control lists the five modes the backend
can actually dispatch — Web, Academic, YouTube, Reddit, Writing. See
[ui/lib/focusModes.ts](ui/lib/focusModes.ts).

### Progress is measured, not simulated

The four stages in the progress UI advance on real WebSocket frames. There are
no timers and no invented percentages: if the backend is slow, the UI sits on
the stage it is actually on.

## Layout

```
src/app.ts              API + WebSocket stub
ui/
  app/                  Routes: /, /search, /history, /settings
  components/
    shell/              Sidebar, header, mobile tab bar
    home/ answer/       Screen composition
    deep/ history/ settings/
  lib/
    search.tsx          The run state machine over the socket
    useSocket.ts        Connection + backoff reconnect
    sources.ts          Document -> panel decoration
    history.ts          Browser-local search history
```

Design tokens live in [ui/app/globals.css](ui/app/globals.css) as CSS variables,
surfaced to Tailwind through `@theme inline` so the light and dark palettes swap
at runtime without a re-render.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · Tailwind CSS 4 · Express 5 · ws
