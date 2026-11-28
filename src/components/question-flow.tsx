"use client";

import { useState } from "react";
import { ChoicePicker } from "@/components/choice-picker";
import { NoteInput } from "@/components/note-input";
import { Button } from "@/components/ui/button";
import { questionByKey } from "@/content/questions";
import {
  MAX_CHOICES,
  STEPS,
  canGoNext,
  choicesOf,
  emptyDraft,
  setNote,
  stepLabel,
  toggleChoice,
  type Draft,
} from "@/lib/draft";

// ② 질문 화면. 4단계: 질문 20개와 1~3개 고르기.
// 장 넘김 카드·[이전]·진행 막대·이어하기는 7단계에서 붙는다.
const PART_LABEL = { year: "올해", next: "내년" } as const;
const MSG_NEED = "마음에 가까운 걸 하나 이상 골라 주세요";
const MSG_FULL = `${MAX_CHOICES}개까지 고를 수 있어요. 바꾸려면 하나를 먼저 빼 주세요`;

function firstQuestionStep(): number {
  return STEPS.findIndex((s) => s.kind === "question");
}

function nextQuestionStep(step: number): number {
  for (let i = step + 1; i < STEPS.length; i++) if (STEPS[i].kind === "question") return i;
  return step;
}

export function QuestionFlow() {
  const [draft, setDraft] = useState<Draft>(() => ({ ...emptyDraft(""), step: firstQuestionStep() }));
  const [full, setFull] = useState(false);

  const step = STEPS[draft.step];
  if (step.kind !== "question") return null; // 장 넘김 카드는 7단계
  const q = questionByKey(step.questionKey)!;
  const label = stepLabel(draft.step)!;
  const selected = choicesOf(draft, q.key);
  const message = full ? MSG_FULL : selected.length === 0 ? MSG_NEED : null;

  return (
    <main className="flex flex-1 flex-col items-center gap-5 text-center">
      <p className="text-xs font-semibold tracking-wider text-muted-foreground tabular-nums">
        {PART_LABEL[label.part]} · {label.index} / {label.total}
      </p>
      <h1 className="text-2xl leading-snug font-extrabold tracking-tight text-balance">{q.title}</h1>
      <p className="-mt-3 text-xs text-muted-foreground">최대 {MAX_CHOICES}개</p>
      <ChoicePicker
        label={q.title}
        kind={q.kind}
        choices={q.choices}
        selected={selected}
        onToggle={(key) => {
          const r = toggleChoice(draft, q.key, key);
          setDraft(r.draft);
          setFull(r.error === "FULL");
        }}
      />
      <NoteInput
        key={q.key}
        initial={draft.answers[q.key]?.note ?? ""}
        onCommit={(raw) => {
          const r = setNote(draft, q.key, raw);
          setDraft(r.draft);
          return { value: r.draft.answers[q.key].note, tooLong: r.error === "TOO_LONG" };
        }}
      />
      <div className="flex-1" />
      <div className="flex w-full flex-col gap-2">
        <p
          role={full ? "alert" : undefined}
          className={full ? "text-xs font-medium text-destructive" : "text-xs text-muted-foreground"}
        >
          {message ?? " "}
        </p>
        <Button
          type="button"
          disabled={!canGoNext(draft)}
          onClick={() => {
            setFull(false);
            setDraft({ ...draft, step: nextQuestionStep(draft.step) });
          }}
          className="h-13 w-full rounded-full text-base font-bold shadow-[0_6px_14px_rgba(31,42,68,0.18)]"
        >
          다음
        </Button>
      </div>
    </main>
  );
}
