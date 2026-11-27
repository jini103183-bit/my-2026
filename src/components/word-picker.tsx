"use client";

import { WORDS } from "@/content/words";
import { cn } from "@/lib/utils";

// F-03 단어 고르기: 라벨 스티커 모양 (docs/디자인.md 3항)
export function WordPicker({
  selected,
  need,
  onToggle,
}: {
  selected: string[];
  need: number;
  onToggle: (word: string) => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-bold tabular-nums" aria-live="polite">
        선택 {selected.length} / {need}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {WORDS.map((w) => {
          const on = selected.includes(w);
          return (
            <button
              key={w}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(w)}
              className={cn(
                "rounded-full border-[1.5px] px-3.5 py-1.5 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                on
                  ? "border-primary bg-accent font-extrabold text-foreground"
                  : "border-border bg-white font-semibold text-foreground hover:border-primary/40",
              )}
            >
              {w}
            </button>
          );
        })}
      </div>
    </div>
  );
}
