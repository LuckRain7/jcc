import type { Snippet } from "./types";
import { readItems, replaceAllItems } from "./githubFile";

const DATA_PATH = "data/snippets.json";

export async function listSnippets(): Promise<Snippet[]> {
  const { items } = await readItems<Snippet>(DATA_PATH);
  return [...items].sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));
}

export async function replaceAllSnippets(items: Snippet[]): Promise<void> {
  return replaceAllItems(DATA_PATH, items, `chore(data): sync ${items.length} 条文本`);
}