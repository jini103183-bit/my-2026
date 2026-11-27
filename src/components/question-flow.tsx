"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { WordPicker } from "@/components/word-picker";
import { OPTION_QUESTIONS } from "@/content/questions";
import { STEPS, canGoNext, emptyDraft, toggleWord, wordsOf, type Draft } from "@/lib/draft";

// ② 질문 화면. 4단계: 단어 고르기. 보기 질문(5단계), 이전·진행 막대·이어하기(7단계)가 붙는다.
const WORD_TITLES = { thisYear: "올해 나를 채운 단어", nextYear: "내년에 갖고 싶은 단어" } as const;
const WORD_DESC = {
  thisYear: "올해의 나와 가장 가까운 단어를 골라 주세요.",
  nextYear: "내년의 나에게 주고 싶은 단어를 골라 주세요.",
} as const;

export function QuestionFlow() {
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(""));
  const [warn, setWarn] = useState<string | null>(null);
  const step = STEPS[draft.step];

  let title = "";
  let body: React.ReactNode = null;
  let need: string | null = null;

  if (step.kind === "words") {
    const selected = wordsOf(draft, step.slot);
    title = WORD_TITLES[step.slot];
    if (selected.length < step.need) need = `단어를 ${step.need - selected.length}개 더 골라 주세요`;
    body = (
      <>
        <p className="text-sm text-muted-foreground">{WORD_DESC[step.slot]}</p>
        <WordPicker
          selected={selected}
          need={step.need}
          onToggle={(w) => {
            const r = toggleWord(draft, step.slot, w);
            setDraft(r.draft);
            setWarn(r.error === "FULL" ? `${step.need}개까지 고를 수 있어요. 바꾸려면 하나를 먼저 빼 주세요` : null);
          }}
        />
      </>
    );
  } else {
    // 5단계에서 보기 질문 화면으로 바뀐다.
    title = OPTION_QUESTIONS.find((q) => q.key === step.questionKey)?.title ?? "";
  }

  const message = warn ?? need;

  return (
    <main className="flex flex-1 flex-col items-center gap-5 text-center">
      <p className="text-xs font-semibold tracking-wider text-muted-foreground tabular-nums">
        {draft.step + 1} / {STEPS.length}
      </p>
      <h1 className="text-2xl leading-snug font-extrabold tracking-tight text-balance">{title}</h1>
      {body}
      <div className="flex-1" />
      <div className="flex w-full flex-col gap-2">
        <p
          role={warn ? "alert" : undefined}
          className={warn ? "text-xs font-medium text-destructive" : "text-xs text-muted-foreground"}
        >
          {message ?? " "}
        </p>
        <Button
          type="button"
          disabled={!canGoNext(draft)}
          onClick={() => {
            setWarn(null);
            setDraft({ ...draft, step: Math.min(draft.step + 1, STEPS.length - 1) });
          }}
          className="h-13 w-full rounded-full text-base font-bold shadow-[0_6px_14px_rgba(31,42,68,0.18)]"
        >
          다음
        </Button>
      </div>
    </main>
  );
}
