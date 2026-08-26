import type { ChatTurn } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

/** Shape returned by GET /api/config in the reference backend. */
export type BackendConfig = {
  providers: Record<string, string[]>;
  selectedProvider: string;
  selectedChatModel: string;
  openaiApiKey: string;
  ollamaApiUrl: string;
};

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path} responded ${res.status}`);
  return (await res.json()) as T;
}

/** POST /api/suggestions — powers the "Keep going" follow-up list. */
export async function getSuggestions(
  chatHistory: Array<Pick<ChatTurn, 'role' | 'content'>>,
): Promise<string[]> {
  const data = await post<{ suggestions: string[] }>('/suggestions', {
    chat_history: chatHistory,
  });
  return data.suggestions ?? [];
}

export async function getConfig(): Promise<BackendConfig> {
  const res = await fetch(`${API_URL}/config`);
  if (!res.ok) throw new Error(`/config responded ${res.status}`);
  return (await res.json()) as BackendConfig;
}

export async function saveConfig(config: {
  selectedProvider: string;
  selectedChatModel: string;
  openAIApiKey: string;
  ollamaApiUrl: string;
}): Promise<void> {
  await post('/config', config);
}
