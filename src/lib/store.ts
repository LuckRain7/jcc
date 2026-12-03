import type { Composition } from "./types";
import { readItems, replaceAllItems } from "./githubFile";

const DATA_PATH = "data/compositions.json";

export async function listCompositions(): Promise<Composition[]> {
  const { items } = await readItems<Composition>(DATA_PATH);
  return [...items].sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));
}

// 同步：用传入的 items 整体覆盖 GitHub 文件（推为主）。
export async function replaceAllCompositions(items: Composition[]): Promise<void> {
  return replaceAllItems(DATA_PATH, items, `chore(data): sync ${items.length} 条阵容`);
}