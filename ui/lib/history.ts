'use client';

import { findMode } from './focusModes';

export type HistoryEntry = {
  id: string;
  q: string;
  mode: string;
  at: number;
};

const KEY = 'cairn.history';
const LIMIT = 200;

function read(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function write(entries: HistoryEntry[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries.slice(0, LIMIT)));
  } catch {
    /* quota or private mode — history is a convenience, not a requirement */
  }
  window.dispatchEvent(new Event('cairn:history'));
}

export function loadHistory(): HistoryEntry[] {
  return read();
}

export function recordSearch(q: string, modeId: string): HistoryEntry {
  const entry: HistoryEntry = {
    id: Math.random().toString(36).slice(2, 9),
    q,
    mode: findMode(modeId).label,
    at: Date.now(),
  };
  write([entry, ...read().filter((e) => e.q !== q)]);
  return entry;
}

export function deleteEntry(id: string) {
  write(read().filter((e) => e.id !== id));
}

export function clearHistory() {
  write([]);
}

/** Bucket entries the way the History screen groups them. */
export function groupHistory(entries: HistoryEntry[]) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86_400_000;
  const startOfWeek = startOfToday - 6 * 86_400_000;

  const buckets: Record<string, HistoryEntry[]> = {
    Today: [],
    Yesterday: [],
    'This week': [],
    Older: [],
  };

  for (const entry of entries) {
    if (entry.at >= startOfToday) buckets.Today.push(entry);
    else if (entry.at >= startOfYesterday) buckets.Yesterday.push(entry);
    else if (entry.at >= startOfWeek) buckets['This week'].push(entry);
    else buckets.Older.push(entry);
  }

  return Object.entries(buckets)
    .filter(([, items]) => items.length > 0)
    .map(([label, items]) => ({ label, items, count: String(items.length) }));
}

/** "14:02" for today and yesterday, "Sat" this week, "Jul" beyond. */
export function stampFor(entry: HistoryEntry): string {
  const date = new Date(entry.at);
  const age = Date.now() - entry.at;
  if (age < 2 * 86_400_000) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  if (age < 7 * 86_400_000) return date.toLocaleDateString([], { weekday: 'short' });
  return date.toLocaleDateString([], { month: 'short' });
}
