/// <reference types="@testing-library/jest-dom" />
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SnippetForm } from "./SnippetForm";

afterEach(() => cleanup());

describe("SnippetForm", () => {
  it("标题或正文为空时保存按钮禁用", () => {
    render(<SnippetForm submitting={false} onSubmit={() => {}} onCancel={() => {}} />);
    expect(screen.getByRole("button", { name: "保存" })).toBeDisabled();
  });

  it("提交时传 trim 后的标题与正文", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<SnippetForm submitting={false} onSubmit={onSubmit} onCancel={() => {}} />);

    await user.type(screen.getByPlaceholderText("标题"), "  常用命令 ");
    await user.type(screen.getByPlaceholderText("正文"), "  npm run test ");
    await user.click(screen.getByRole("button", { name: "保存" }));

    expect(onSubmit).toHaveBeenCalledWith({ title: "常用命令", content: "npm run test" });
  });

  it("编辑时回填初始值", () => {
    render(
      <SnippetForm
        initial={{ id: "1", title: "旧标题", content: "旧正文", created_at: "t", updated_at: "t" }}
        submitting={false}
        onSubmit={() => {}}
        onCancel={() => {}}
      />,
    );
    expect(screen.getByDisplayValue("旧标题")).toBeInTheDocument();
    expect(screen.getByDisplayValue("旧正文")).toBeInTheDocument();
  });
});