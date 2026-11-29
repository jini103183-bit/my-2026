"use client";

import type { Choice } from "@/content/questions";
import { MAX_CHOICES } from "@/lib/draft";
import { cn } from "@/lib/utils";

// F-03 단어 질문(태그) / F-04 보기 질문(세로 목록). 고르면 포인트 컬러. 둘 다 1~3개 (docs/디자인.md 3·4항)
export function ChoicePicker({
  label,
  kind,
  choices,
  selected,
  onToggle,
}: {
  label: string;
  kind: "word" | "option";
  choices: Choice[];
  selected: string[];
  onToggle: (choiceKey: string) => void;
}) {
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <p className="text-sm font-bold tabular-nums" aria-live="polite">
        선택 {selected.length} / {MAX_CHOICES}
      </p>
      <div
        role="group"
        aria-label={label}
        className={kind === "word" ? "flex flex-wrap justify-center gap-x-2 gap-y-3" : "flex w-full flex-col gap-3"}
      >
        {choices.map((c) => {
          const on = selected.includes(c.key);
          return (
            <button
              key={c.key}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(c.key)}
              className={cn(
                "key-light rounded-lg text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                kind === "word" ? "px-3 py-1.5" : "w-full px-4 py-2.5 text-[15px]",
                on && "font-bold",
              )}
            >
              {c.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
