/// <reference types="@testing-library/jest-dom" />
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SnippetRow } from "./SnippetRow";

beforeEach(() => {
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

describe("SnippetRow", () => {
  it("展示标题与正文", () => {
    render(<SnippetRow item={item} onEdit={() => {}} onDelete={() => {}} />);
    expect(screen.getByText("常用命令")).toBeInTheDocument();
    expect(screen.getByText("npm run test")).toBeInTheDocument();
  });

  it("点击整行复制正文并提示已复制", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    render(<SnippetRow item={item} onEdit={() => {}} onDelete={() => {}} />);

    await user.click(screen.getByRole("button", { name: /复制 常用命令/ }));

    expect(writeText).toHaveBeenCalledWith("npm run test");
    expect(await screen.findByText(/已复制/)).toBeInTheDocument();
  });

  it("剪贴板失败时显示降级文本框", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    render(<SnippetRow item={item} onEdit={() => {}} onDelete={() => {}} />);

    await user.click(screen.getByRole("button", { name: /复制 常用命令/ }));

    expect(await screen.findByDisplayValue("npm run test")).toBeInTheDocument();
  });

  it("多行正文的降级复制保留换行（textarea）", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    const multiline = { ...item, content: "line1\nline2" };
    render(<SnippetRow item={multiline} onEdit={() => {}} onDelete={() => {}} />);

    await user.click(screen.getByRole("button", { name: /复制 常用命令/ }));

    const el = (await screen.findByRole("textbox")) as HTMLTextAreaElement;
    expect(el.tagName).toBe("TEXTAREA");
    expect(el.value).toBe("line1\nline2");
  });

  it("⋯ 菜单点编辑触发 onEdit", async () => {
    const onEdit = vi.fn();
    const user = userEvent.setup();
    render(<SnippetRow item={item} onEdit={onEdit} onDelete={() => {}} />);

    await user.click(screen.getByRole("button", { name: "更多操作" }));
    await user.click(screen.getByRole("button", { name: "编辑" }));

    expect(onEdit).toHaveBeenCalledWith(item);
  });

  it("⋯ 菜单点删除并确认后触发 onDelete", async () => {
    const onDelete = vi.fn();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();
    render(<SnippetRow item={item} onEdit={() => {}} onDelete={onDelete} />);

    await user.click(screen.getByRole("button", { name: "更多操作" }));
    await user.click(screen.getByRole("button", { name: "删除" }));

    expect(onDelete).toHaveBeenCalledWith("1");
  });

  it("取消删除时不触发 onDelete", async () => {
    const onDelete = vi.fn();
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const user = userEvent.setup();
    render(<SnippetRow item={item} onEdit={() => {}} onDelete={onDelete} />);

    await user.click(screen.getByRole("button", { name: "更多操作" }));
    await user.click(screen.getByRole("button", { name: "删除" }));

    expect(onDelete).not.toHaveBeenCalled();
  });
});