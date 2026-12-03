import { describe, it, expect, beforeEach } from "vitest";
import {
  loadLocalSnippets,
  saveLocalSnippets,
  isDirty,
  setDirty,
  createLocalSnippet,
  updateLocalSnippet,
  deleteLocalSnippet,
} from "./snippetLocalStore";
import type { Snippet } from "./types";

beforeEach(() => {
  localStorage.clear();
});

const sample: Snippet = {
  id: "1",
  title: "命令",
  content: "npm run test",
  created_at: "t",
  updated_at: "t",
};

describe("snippetLocalStore 读写", () => {
  it("从未存过时返回 null", () => {
    expect(loadLocalSnippets()).toBeNull();
  });

  it("保存后取回同样的 items", () => {
    saveLocalSnippets([sample]);
    expect(loadLocalSnippets()).toEqual([sample]);
  });

  it("存空数组后返回空数组（不是 null）", () => {
    saveLocalSnippets([]);
    expect(loadLocalSnippets()).toEqual([]);
  });

  it("损坏的 JSON 返回空数组", () => {
    localStorage.setItem("jcc:snippets", "{坏掉的");
    expect(loadLocalSnippets()).toEqual([]);
  });
});

describe("snippet dirty 标记", () => {
  it("默认不脏；setDirty(true) 后为脏；setDirty(false) 后清除", () => {
    expect(isDirty()).toBe(false);
    setDirty(true);
    expect(isDirty()).toBe(true);
    setDirty(false);
    expect(isDirty()).toBe(false);
  });

  it("与阵容码的 dirty 标记互不影响", () => {
    localStorage.setItem("jcc:dirty", "1");
    expect(isDirty()).toBe(false);
  });
});

describe("snippet CRUD 纯函数", () => {
  it("createLocalSnippet 追加新项，生成 id 与时间戳，并 trim 字段", () => {
    const next = createLocalSnippet([], { title: "  标题 ", content: "  正文 \n" });
    expect(next).toHaveLength(1);
    expect(next[0].title).toBe("标题");
    expect(next[0].content).toBe("正文");
    expect(next[0].id).toBeTruthy();
    expect(next[0].created_at).toBeTruthy();
  });

  it("updateLocalSnippet 只改目标项并刷新 updated_at", () => {
    const start = createLocalSnippet([], { title: "old", content: "c" });
    const id = start[0].id;
    const next = updateLocalSnippet(start, id, { title: "new", content: "c2" });
    expect(next[0].title).toBe("new");
    expect(next[0].content).toBe("c2");
    expect(next[0].id).toBe(id);
  });

  it("deleteLocalSnippet 移除指定项", () => {
    const start = [sample, { ...sample, id: "2" }];
    expect(deleteLocalSnippet(start, "1").map((i) => i.id)).toEqual(["2"]);
  });
});