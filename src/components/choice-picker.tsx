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
        className={kind === "word" ? "flex flex-wrap justify-center gap-2" : "flex w-full flex-col gap-2"}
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
                "rounded-md border-[1.5px] text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                kind === "word" ? "px-3 py-1.5" : "w-full px-4 py-2.5 text-[15px]",
                on
                  ? "border-[var(--point)] bg-[var(--point-soft)] font-bold text-foreground"
                  : "border-border bg-white text-foreground hover:border-foreground/50",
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
