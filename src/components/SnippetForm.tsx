"use client";

import { useState } from "react";
import type { Snippet } from "@/lib/types";

export interface SnippetFormValue {
  title: string;
  content: string;
}

export function SnippetForm({
  initial,
  onSubmit,
  onCancel,
  submitting,
}: {
  initial?: Snippet | null;
  onSubmit: (value: SnippetFormValue) => void;
  onCancel: () => void;
  submitting: boolean;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [content, setContent] = useState(initial?.content ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({ title: title.trim(), content: content.trim() });
  }

  const inputCls =
    "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-base outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900";

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="标题"
        className={inputCls}
      />
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="正文"
        rows={5}
        className={inputCls}
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-lg border border-neutral-300 py-2.5 text-base dark:border-neutral-700"
        >
          取消
        </button>
        <button
          type="submit"
          disabled={submitting || !title.trim() || !content.trim()}
          className="flex-1 rounded-lg bg-neutral-900 py-2.5 text-base font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
        >
          {submitting ? "保存中…" : "保存"}
        </button>
      </div>
    </form>
  );
}