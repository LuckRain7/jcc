export const RAPID_CLICK_COUNT = 5;
export const RAPID_CLICK_WINDOW_MS = 2000;

export interface RapidClickState {
  clicks: number[];
  triggered: boolean;
}

// 记录一次点击并判断是否达成「快速连点」。
// 只保留时间窗口内的点击；达到次数后清空计数，避免下次点击立刻重复触发。
export function registerRapidClick(previous: number[], now: number): RapidClickState {
  const recent = previous.filter((t) => now - t <= RAPID_CLICK_WINDOW_MS);
  const clicks = [...recent, now];
  if (clicks.length >= RAPID_CLICK_COUNT) {
    return { clicks: [], triggered: true };
  }
  return { clicks, triggered: false };
}