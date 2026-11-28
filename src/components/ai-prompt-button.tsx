"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

// 내 AI에게 더 물어보기 (docs/기능명세서.md F-15): 편지 아래 작은 보조 버튼, 내 결과에서만
const MSG_COPIED = "복사했어요. 쓰는 AI에 붙여 넣어 보세요";
const MSG_MANUAL = "아래 글을 길게 눌러 복사해 주세요";

export function AiPromptButton({ prompt }: { prompt: string }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");

  async function copy() {
    try {
      if (typeof navigator.clipboard?.writeText !== "function") throw new Error("no clipboard");
      await navigator.clipboard.writeText(prompt);
      setState("copied");
    } catch {
      setState("manual");
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        type="button"
        variant="outline"
        onClick={copy}
        className="h-10 rounded-full bg-white px-5 text-sm font-semibold"
      >
        ✦ 내 AI에게 더 물어보기
      </Button>
      <p role="status" className="text-center text-xs text-muted-foreground">
        {state === "copied" ? MSG_COPIED : ""}
      </p>
      {state === "manual" && (
        <div className="flex w-full flex-col gap-1.5">
          <p role="alert" className="text-xs font-medium text-destructive">
            {MSG_MANUAL}
          </p>
          <textarea
            aria-label="AI에게 붙여 넣을 글"
            readOnly
            value={prompt}
            rows={12}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded-xl border bg-[var(--ice)] p-3 text-xs leading-relaxed"
          />
        </div>
      )}
    </div>
  );
}
