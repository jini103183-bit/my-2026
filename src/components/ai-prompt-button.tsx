"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PROMPT_THEMES, type PromptTheme } from "@/lib/prompt";

// 내 AI에게 더 물어보기 (docs/기능명세서.md F-15): 내 결과에서만. 위로·충고·응원 중 하나를 골라 복사한다.
const MSG_COPIED = "복사했어요. 쓰는 AI에 붙여 넣어 보세요";
const MSG_MANUAL = "아래 글을 길게 눌러 복사해 주세요";

export function AiPromptButton({ prompts }: { prompts: Record<PromptTheme, string> }) {
  const [state, setState] = useState<{ kind: "idle" | "copied" | "manual"; theme: PromptTheme | null }>({
    kind: "idle",
    theme: null,
  });

  async function copy(theme: PromptTheme) {
    try {
      if (typeof navigator.clipboard?.writeText !== "function") throw new Error("no clipboard");
      await navigator.clipboard.writeText(prompts[theme]);
      setState({ kind: "copied", theme });
    } catch {
      setState({ kind: "manual", theme });
    }
  }

  return (
    <section aria-labelledby="ai-title" className="flex flex-col gap-3 text-left">
      <h2 id="ai-title" className="dot-print text-sm text-[var(--point)]">
        ✦ 내 AI에게 더 물어보기
      </h2>
      <p className="text-xs text-muted-foreground">
        요약이 아니라 새로운 관점의 답을 받아요. 원하는 걸 누르면 질문이 복사돼요.
      </p>
      <div className="grid grid-cols-3 gap-2.5">
        {PROMPT_THEMES.map((t) => (
          <Button
            key={t.key}
            type="button"
            variant="outline"
            aria-pressed={state.theme === t.key}
            onClick={() => copy(t.key)}
            className="h-auto flex-col gap-0.5 rounded-lg px-1 py-2.5 whitespace-normal"
          >
            <span className="text-sm font-bold">{t.label}</span>
            <span className="text-[10px] leading-snug text-muted-foreground">{t.desc}</span>
          </Button>
        ))}
      </div>
      <p role="status" className="min-h-4 text-center text-xs text-muted-foreground">
        {state.kind === "copied" ? MSG_COPIED : ""}
      </p>
      {state.kind === "manual" && state.theme && (
        <div className="flex w-full flex-col gap-1.5">
          <p role="alert" className="text-xs font-medium text-destructive">
            {MSG_MANUAL}
          </p>
          <textarea
            aria-label="AI에게 붙여 넣을 글"
            readOnly
            value={prompts[state.theme]}
            rows={12}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded-md border bg-[var(--ice)] p-3 text-xs leading-relaxed"
          />
        </div>
      )}
    </section>
  );
}
