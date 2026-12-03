"use client";

import { useState } from "react";
import type { Snippet } from "@/lib/types";

export function SnippetRow({
  item,
  onEdit,
  onDelete,
}: {
  item: Snippet;
  onEdit: (item: Snippet) => void;
  onDelete: (id: string) => void;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "fallback">("idle");
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleCopy() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("no clipboard");
      await navigator.clipboard.writeText(item.content);
      setStatus("copied");
      setTimeout(() => setStatus("idle"), 1500);
    } catch {
      setStatus("fallback");
    }
  }

  function handleDelete() {
    setMenuOpen(false);
    if (window.confirm(`删除「${item.title}」？`)) {
      onDelete(item.id);
    }
  }

  return (
    <div className="relative border-b border-neutral-200 dark:border-neutral-800">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`复制 ${item.title}`}
          className="flex min-w-0 flex-1 items-center gap-2 py-2.5 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{item.title}</span>
            <span className="block truncate text-xs text-neutral-400">{item.content}</span>
          </span>
          <span
            className={`shrink-0 text-xs font-semibold ${
              status === "copied" ? "text-emerald-600" : "text-neutral-400"
            }`}
          >
            {status === "copied" ? "已复制 ✓" : "复制"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="更多操作"
          aria-expanded={menuOpen}
          className="shrink-0 rounded-md px-1.5 py-1 text-lg leading-none text-neutral-400 active:bg-neutral-100 dark:active:bg-neutral-800"
        >
          ⋯
        </button>
      </div>

      {menuOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} aria-hidden />
          <div className="absolute right-1 top-10 z-20 w-24 overflow-hidden rounded-lg border border-neutral-200 bg-white text-sm shadow-lg dark:border-neutral-700 dark:bg-neutral-900">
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
        <div className="pb-2">
          <p className="mb-1 text-xs text-neutral-500">无法自动复制，长按选中：</p>
          <textarea
            readOnly
            rows={3}
            value={item.content}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full resize-none rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-xs dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>
      )}
    </div>
  );
}