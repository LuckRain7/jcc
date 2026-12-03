/// <reference types="@testing-library/jest-dom" />
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SnippetsApp } from "./SnippetsApp";

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
afterEach(() => cleanup());

const item = {
  id: "1",
  title: "常用命令",
  content: "npm run test",
  created_at: "t",
  updated_at: "t",
};

describe("SnippetsApp", () => {
  it("点「返回阵容」触发 onBack", async () => {
    const onBack = vi.fn();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const user = userEvent.setup();
    render(<SnippetsApp onBack={onBack} />);

    await user.click(screen.getByRole("button", { name: /返回阵容/ }));

    expect(onBack).toHaveBeenCalled();
  });

  it("云端不可用时展示本地缓存的文本", async () => {
    localStorage.setItem("jcc:snippets", JSON.stringify({ items: [item] }));
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    render(<SnippetsApp onBack={() => {}} />);

    expect(await screen.findByText("常用命令")).toBeInTheDocument();
  });

  it("有未同步的本地改动时，云端刷新不覆盖本地", async () => {
    const localItem = { ...item, id: "local", title: "本地标题" };
    const cloudItem = { ...item, id: "cloud", title: "云端标题" };
    localStorage.setItem("jcc:snippets", JSON.stringify({ items: [localItem] }));
    localStorage.setItem("jcc:snippets:dirty", "1");
    let resolveFetch!: (value: unknown) => void;
    const fetchMock = vi.fn(
      () => new Promise((resolve) => { resolveFetch = resolve; }),
    );
    vi.stubGlobal("fetch", fetchMock);
    render(<SnippetsApp onBack={() => {}} />);

    await screen.findByText("本地标题");
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await act(async () => {
      resolveFetch({ ok: true, status: 200, json: async () => ({ items: [cloudItem] }) });
    });

    expect(screen.queryByText("云端标题")).not.toBeInTheDocument();
    expect(screen.getByText("本地标题")).toBeInTheDocument();
    expect(localStorage.getItem("jcc:snippets:dirty")).toBe("1");
  });

  it("没有未同步改动时用云端数据覆盖本地", async () => {
    const localItem = { ...item, id: "local", title: "本地标题" };
    const cloudItem = { ...item, id: "cloud", title: "云端标题" };
    localStorage.setItem("jcc:snippets", JSON.stringify({ items: [localItem] }));
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ items: [cloudItem] }) }),
    );
    render(<SnippetsApp onBack={() => {}} />);

    expect(await screen.findByText("云端标题")).toBeInTheDocument();
    expect(screen.queryByText("本地标题")).not.toBeInTheDocument();
  });

  it("加载完成前同步按钮禁用", () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    render(<SnippetsApp onBack={() => {}} />);

    expect(screen.getByRole("button", { name: /同步/ })).toBeDisabled();
  });

  it("新增文本后出现在列表并写入本地缓存", async () => {
    localStorage.setItem("jcc:snippets", JSON.stringify({ items: [] }));
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const user = userEvent.setup();
    render(<SnippetsApp onBack={() => {}} />);

    await user.click(screen.getByRole("button", { name: "新增文本" }));
    await user.type(screen.getByPlaceholderText("标题"), "新标题");
    await user.type(screen.getByPlaceholderText("正文"), "新正文");
    await user.click(screen.getByRole("button", { name: "保存" }));

    expect(await screen.findByText("新标题")).toBeInTheDocument();
    const stored = JSON.parse(localStorage.getItem("jcc:snippets")!);
    expect(stored.items[0].title).toBe("新标题");
  });

  it("点同步把当前列表 POST 到 /api/snippets", async () => {
    localStorage.setItem("jcc:snippets", JSON.stringify({ items: [item] }));
    const fetchMock = vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        return Promise.resolve({ ok: true, status: 200, json: async () => ({ ok: true }) });
      }
      return Promise.resolve({ ok: true, status: 200, json: async () => ({ items: [item] }) });
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<SnippetsApp onBack={() => {}} />);

    await screen.findByText("常用命令");
    await user.click(screen.getByRole("button", { name: /同步/ }));

    await waitFor(() => {
      const post = fetchMock.mock.calls.find(([, init]) => init?.method === "POST");
      expect(post?.[0]).toBe("/api/snippets");
      expect(JSON.parse(post![1].body).items).toEqual([item]);
    });
  });
});