import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/snippetStore", () => ({
  listSnippets: vi.fn(),
  replaceAllSnippets: vi.fn(),
}));

import { listSnippets, replaceAllSnippets } from "@/lib/snippetStore";
import { GET, POST } from "./route";

beforeEach(() => vi.clearAllMocks());

describe("GET /api/snippets", () => {
  it("返回列表", async () => {
    vi.mocked(listSnippets).mockResolvedValue([
      { id: "1", title: "t", content: "c", created_at: "t", updated_at: "t" },
    ]);
    const res = await GET();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.items).toHaveLength(1);
  });

  it("store 抛错时返回 500", async () => {
    vi.mocked(listSnippets).mockRejectedValue(new Error("boom"));
    const res = await GET();
    expect(res.status).toBe(500);
  });
});

describe("POST /api/snippets（同步覆盖）", () => {
  it("items 不是数组返回 400", async () => {
    const req = new Request("http://x", { method: "POST", body: JSON.stringify({ items: "x" }) });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("body 非法 JSON 返回 400", async () => {
    const req = new Request("http://x", { method: "POST", body: "{坏" });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("items 内含格式不对的对象返回 400", async () => {
    const req = new Request("http://x", { method: "POST", body: JSON.stringify({ items: [{ id: "1" }] }) });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("合法 items 整体覆盖并返回 200", async () => {
    vi.mocked(replaceAllSnippets).mockResolvedValue(undefined);
    const items = [{ id: "1", title: "t", content: "c", created_at: "t", updated_at: "t" }];
    const req = new Request("http://x", { method: "POST", body: JSON.stringify({ items }) });
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(replaceAllSnippets).toHaveBeenCalledWith(items);
  });

  it("store 抛错时返回 500", async () => {
    vi.mocked(replaceAllSnippets).mockRejectedValue(new Error("boom"));
    const req = new Request("http://x", { method: "POST", body: JSON.stringify({ items: [] }) });
    const res = await POST(req);
    expect(res.status).toBe(500);
  });
});