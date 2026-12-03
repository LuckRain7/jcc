// GitHub Contents API 文件读写通用逻辑：按路径读写 `{ "items": [...] }` 形式的 JSON 文件。
// 数据文件都是这个形状，阵容码与隐藏页文本共用。

interface RepoConfig {
  token: string;
  repo: string;
  branch: string;
}

function getConfig(): RepoConfig {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH ?? "master";
  if (!token) throw new Error("缺少 GITHUB_TOKEN 环境变量");
  if (!repo) throw new Error("缺少 GITHUB_REPO 环境变量");
  return { token, repo, branch };
}

export interface FileState<T> {
  items: T[];
  sha: string | undefined;
}

export async function readItems<T>(path: string): Promise<FileState<T>> {
  const cfg = getConfig();
  const url = `https://api.github.com/repos/${cfg.repo}/contents/${path}?ref=${cfg.branch}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "jcc-app",
    },
    cache: "no-store",
  });
  if (res.status === 404) return { items: [], sha: undefined };
  if (!res.ok) throw new Error(`GitHub 读取失败: ${res.status}`);
  const json = await res.json();
  const content = Buffer.from(json.content, "base64").toString("utf-8");
  const parsed = content.trim() ? JSON.parse(content) : { items: [] };
  return { items: parsed.items ?? [], sha: json.sha };
}

async function writeItems<T>(
  path: string,
  items: T[],
  sha: string | undefined,
  message: string,
): Promise<void> {
  const cfg = getConfig();
  const url = `https://api.github.com/repos/${cfg.repo}/contents/${path}`;
  const body = {
    message,
    content: Buffer.from(JSON.stringify({ items }, null, 2)).toString("base64"),
    branch: cfg.branch,
    ...(sha ? { sha } : {}),
  };
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "jcc-app",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = new Error(`GitHub 写入失败: ${res.status}`) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
}

// 读-改-写，sha 冲突(409/422)时用最新 sha 重做一次
async function mutate<T, R>(
  path: string,
  apply: (items: T[]) => { items: T[]; message: string; result: R },
): Promise<R> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    const { items, sha } = await readItems<T>(path);
    const { items: next, message, result } = apply(items);
    try {
      await writeItems(path, next, sha, message);
      return result;
    } catch (e) {
      lastErr = e;
      const status = (e as { status?: number }).status;
      if ((status === 409 || status === 422) && attempt === 0) continue;
      throw e;
    }
  }
  throw lastErr;
}

// 用传入的 items 整体覆盖文件（推为主）。
export async function replaceAllItems<T>(
  path: string,
  items: T[],
  message: string,
): Promise<void> {
  return mutate(path, () => ({ items, message, result: undefined }));
}