import cors from "cors";
import express from "express";
import http from "http";
import { WebSocketServer, type WebSocket } from "ws";

/**
 * Development stub.
 *
 * This server speaks the FutureSearch wire protocol but does no searching and
 * no model calls — it exists so the UI has something to connect to while the
 * real agents are built. Every handler below is marked STUB and is meant to be
 * replaced, not extended.
 */

const PORT = Number(process.env.PORT ?? 3001);

const app = express();
const server = http.createServer(app);

app.use(cors({ origin: "*" }));
app.use(express.json());

app.get("/api", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

// STUB — the real version reads config.toml and lists installed providers.
app.get("/api/config", (_req, res) => {
  res.status(200).json({
    providers: {
      openai: ["gpt-4o-mini", "gpt-4o"],
      ollama: ["llama3.1", "mistral"],
    },
    selectedProvider: "openai",
    selectedChatModel: "gpt-4o-mini",
    openaiApiKey: "",
    ollamaApiUrl: "http://localhost:11434",
  });
});

// STUB — accepts and discards.
app.post("/api/config", (_req, res) => {
  res.status(200).json({ message: "config updated" });
});

// STUB — the real version runs the suggestion-generator agent.
app.post("/api/suggestions", (_req, res) => {
  res.status(200).json({
    suggestions: [
      "What is the strongest counter-argument here?",
      "Which of these sources disagree with each other?",
      "Explain this for someone new to the topic",
      "What changed in the last six months?",
    ],
  });
});

/* -------------------------------------------------------------------------- */
/* WebSocket                                                                   */
/* -------------------------------------------------------------------------- */

type InboundMessage = {
  type: string;
  content: string;
  focusMode: string;
  history: Array<[string, string]>;
};

const FOCUS_MODES = [
  "webSearch",
  "academicSearch",
  "writingAssistant",
  "youtubeSearch",
  "redditSearch",
];

/** STUB — stands in for the documents a retriever would return. */
const stubSources = (query: string) => [
  {
    pageContent: `A placeholder passage standing in for a retrieved document about "${query}". The real backend fills this with page content from the search index.`,
    metadata: {
      title: "Placeholder result from the search index",
      url: "https://example.com/one",
    },
  },
  {
    pageContent:
      "A second placeholder passage. Sources arrive in one frame, before the answer starts streaming, which is why the panel fills first.",
    metadata: { title: "Second placeholder result", url: "https://www.nature.com/two" },
  },
  {
    pageContent:
      "A third placeholder passage, from a different domain so the panel has more than one group to show.",
    metadata: { title: "Third placeholder result", url: "https://www.reuters.com/three" },
  },
];

const send = (ws: WebSocket, payload: unknown) => {
  if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(payload));
};

/** STUB — streams a canned answer so the UI's lifecycle can be exercised. */
const streamStubAnswer = (ws: WebSocket, messageId: string, parsed: InboundMessage) => {
  const body = [
    `This is a stubbed answer to "${parsed.content}". No search ran and no model was called — `,
    `the backend is a placeholder that speaks the real wire protocol so the interface can be `,
    `built against it [1].\n\n`,
    `## What is actually wired up\n\n`,
    `Sources arrive in a single \`sources\` frame before any text [2], then the answer streams in `,
    `as \`message\` frames, then a \`messageEnd\` frame closes the run [3].\n\n`,
    `- Focus mode received: **${parsed.focusMode}**\n`,
    `- Turns in history: **${parsed.history?.length ?? 0}**\n\n`,
    `Replace this handler with the real agent and nothing in the UI needs to change.`,
  ];

  let i = 0;
  const timer = setInterval(() => {
    if (ws.readyState !== ws.OPEN) {
      clearInterval(timer);
      return;
    }

    if (i >= body.length) {
      clearInterval(timer);
      send(ws, { type: "messageEnd", messageId });
      return;
    }

    send(ws, { type: "message", data: body[i], messageId });
    i += 1;
  }, 180);

  ws.once("close", () => clearInterval(timer));
};

const wss = new WebSocketServer({ server });

wss.on("connection", (ws) => {
  console.log("WS client connected");

  ws.on("message", (raw) => {
    let parsed: InboundMessage;

    try {
      parsed = JSON.parse(raw.toString()) as InboundMessage;
    } catch {
      send(ws, { type: "error", data: "Invalid message format" });
      return;
    }

    if (parsed.type !== "message" || !parsed.content) {
      send(ws, { type: "error", data: "Invalid message format" });
      return;
    }

    if (!FOCUS_MODES.includes(parsed.focusMode)) {
      send(ws, { type: "error", data: "Invalid focus mode" });
      return;
    }

    const messageId = Math.random().toString(36).substring(7);

    // Sources first, then the streamed answer — the order the UI expects.
    setTimeout(() => {
      send(ws, { type: "sources", data: stubSources(parsed.content), messageId });
      setTimeout(() => streamStubAnswer(ws, messageId, parsed), 400);
    }, 600);
  });

  ws.on("close", () => console.log("WS client disconnected"));
});

server.listen(PORT, () => {
  console.log(`API + WS stub listening on http://localhost:${PORT}`);
});
