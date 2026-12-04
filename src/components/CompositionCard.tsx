"use client";

import { useState } from "react";
import type { Composition } from "@/lib/types";

// 展示用：把作者标注【..】拆出来单独显示，标题本身原样保留，不删任何字符。
function parseName(raw: string): { title: string; author: string | null } {
  let s = raw.trim();
  let author: string | null = null;
  const m = s.match(/【([^】]+)】/);
  if (m) {
    author = m[1];
    s = s.replace(m[0], "").trim();
  }
  return { title: s || raw, author };
}

export function CompositionCard({
  item,
  onEdit,
  onDelete,
  onTogglePin,
}: {
  item: Composition;
  onEdit: (item: Composition) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "fallback">("idle");
  const [menuOpen, setMenuOpen] = useState(false);
  const { title } = parseName(item.name);
  const pinned = Boolean(item.pinned_at);

  async function handleCopy() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("no clipboard");
      await navigator.clipboard.writeText(item.code);
      setStatus("copied");
      setTimeout(() => setStatus("idle"), 1500);
    } catch {
      setStatus("fallback");
    }
  }

  function handleDelete() {
    setMenuOpen(false);
    if (window.confirm(`删除「${item.name}」？`)) {
      onDelete(item.id);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`复制 ${title} 阵容码`}
        className={`flex min-h-[44px] w-full items-center rounded-xl border py-2.5 pl-3 pr-9 text-left transition-colors ${
          status === "copied"
            ? "border-emerald-300 bg-emerald-50 dark:border-emerald-800/70 dark:bg-emerald-950/40"
            : "border-neutral-200 bg-white active:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:active:bg-neutral-800"
        }`}
      >
        <span className="flex min-w-0 flex-1 items-center gap-1">
          {pinned && <span className="shrink-0 text-neutral-400" aria-label="已置顶">📌</span>}
          <span className="min-w-0 truncate text-sm font-semibold">{title}</span>
          {status === "copied" && (
            <span className="shrink-0 text-emerald-600" aria-label="已复制">
              ✅
            </span>
          )}
        </span>
      </button>

      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        aria-label="更多操作"
        aria-expanded={menuOpen}
        className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md px-1.5 py-0.5 text-lg leading-none text-neutral-400 active:bg-neutral-100 dark:active:bg-neutral-800"
      >
        ⋯
      </button>

      {menuOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} aria-hidden />
          <div className="absolute right-1 top-full z-20 mt-1 w-24 overflow-hidden rounded-lg border border-neutral-200 bg-white text-sm shadow-lg dark:border-neutral-700 dark:bg-neutral-900">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onTogglePin(item.id);
              }}
              className="block w-full px-3 py-2 text-left active:bg-neutral-100 dark:active:bg-neutral-800"
            >
              {pinned ? "取消置顶" : "置顶"}
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onEdit(item);
              }}
              className="block w-full px-3 py-2 text-left active:bg-neutral-100 dark:active:bg-neutral-800"
            >
              编辑
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="block w-full px-3 py-2 text-left text-red-500 active:bg-red-50 dark:active:bg-red-950"
            >
              删除
            </button>
          </div>
        </>
      )}

      {status === "fallback" && (
        <div className="absolute inset-x-0 top-full z-20 mt-1 space-y-1 rounded-lg border border-neutral-200 bg-white p-2 shadow-lg dark:border-neutral-700 dark:bg-neutral-900">
          <p className="text-xs text-neutral-500">无法自动复制，长按选中：</p>
          <input
            readOnly
            value={item.code}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded border border-neutral-300 bg-white px-2 py-1.5 text-xs dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>
      )}
    </div>
  );
}
