import { describe, it, expect } from "vitest";
import {
  registerRapidClick,
  RAPID_CLICK_COUNT,
  RAPID_CLICK_WINDOW_MS,
} from "./rapidClick";

function click(times: number[], at: number) {
  return registerRapidClick(times, at);
}

describe("registerRapidClick", () => {
  it("窗口内连点满 5 次触发", () => {
    let clicks: number[] = [];
    let triggered = false;
    for (let i = 0; i < RAPID_CLICK_COUNT; i++) {
      const r = click(clicks, 1000 + i * 100);
      clicks = r.clicks;
      triggered = r.triggered;
    }
    expect(triggered).toBe(true);
  });

  it("少点一次不触发", () => {
    let clicks: number[] = [];
    let triggered = false;
    for (let i = 0; i < RAPID_CLICK_COUNT - 1; i++) {
      const r = click(clicks, 1000 + i * 100);
      clicks = r.clicks;
      triggered = r.triggered;
    }
    expect(triggered).toBe(false);
    expect(clicks).toHaveLength(RAPID_CLICK_COUNT - 1);
  });

  it("超出时间窗口的旧点击被丢弃", () => {
    const old = [-5000, -4500, -4000, -3500];
    const r = click(old, 0);
    expect(r.triggered).toBe(false);
    expect(r.clicks).toEqual([0]);
  });

  it("触发后清空计数，下一次点击重新开始", () => {
    const r = click([0, 1, 2, 3], 4);
    expect(r.triggered).toBe(true);
    expect(r.clicks).toEqual([]);
    expect(click(r.clicks, 5)).toEqual({ clicks: [5], triggered: false });
  });
});