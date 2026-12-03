import type { Snippet } from "./types";

const KEY = "jcc:snippets";
const DIRTY_KEY = "jcc:snippets:dirty";

export interface SnippetFields {
  title: string;
  content: string;
}

// 读本地缓存。从未存过返回 null（用于判断是否需要从云端拉种子）。
export function loadLocalSnippets(): Snippet[] | null {
  const raw = localStorage.getItem(KEY);
  if (raw === null) return null;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.items) ? parsed.items : [];
  } catch {
    return [];
  }
}

export function saveLocalSnippets(items: Snippet[]): void {
  localStorage.setItem(KEY, JSON.stringify({ items }));
}

export function isDirty(): boolean {
  return localStorage.getItem(DIRTY_KEY) === "1";
}

export function setDirty(value: boolean): void {
  if (value) localStorage.setItem(DIRTY_KEY, "1");
  else localStorage.removeItem(DIRTY_KEY);
}

export function createLocalSnippet(items: Snippet[], input: SnippetFields): Snippet[] {
  const now = new Date().toISOString();
  const item: Snippet = {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    content: input.content.trim(),
    created_at: now,
    updated_at: now,
  };
  return [...items, item];
}

export function updateLocalSnippet(
  items: Snippet[],
  id: string,
  input: SnippetFields,
): Snippet[] {
  return items.map((it) =>
    it.id === id
      ? {
          ...it,
          title: input.title.trim(),
          content: input.content.trim(),
          updated_at: new Date().toISOString(),
        }
      : it,
  );
}

export function deleteLocalSnippet(items: Snippet[], id: string): Snippet[] {
  return items.filter((it) => it.id !== id);
}