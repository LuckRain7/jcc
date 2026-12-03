/// <reference types="@testing-library/jest-dom" />
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CompositionsApp } from "./CompositionsApp";

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ items: [] }) }),
  );
});
afterEach(() => cleanup());

describe("CompositionsApp 隐藏页入口", () => {
  it("快速连点标题 5 次进入隐藏页", async () => {
    const user = userEvent.setup();
    render(<CompositionsApp />);

    const title = await screen.findByRole("heading", { name: "金铲铲阵容码" });
    for (let i = 0; i < 5; i++) {
      await user.click(title);
    }

    expect(await screen.findByRole("button", { name: /返回阵容/ })).toBeInTheDocument();
  });

  it("隐藏页点「返回阵容」回到阵容页", async () => {
    const user = userEvent.setup();
    render(<CompositionsApp />);

    const title = await screen.findByRole("heading", { name: "金铲铲阵容码" });
    for (let i = 0; i < 5; i++) {
      await user.click(title);
    }
    await user.click(await screen.findByRole("button", { name: /返回阵容/ }));

    expect(await screen.findByRole("heading", { name: "金铲铲阵容码" })).toBeInTheDocument();
  });
});