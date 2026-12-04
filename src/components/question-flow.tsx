"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChapterCard } from "@/components/chapter-card";
import { ChoicePicker } from "@/components/choice-picker";
import { NoteInput } from "@/components/note-input";
import { PRINT_MS, PrintingScreen } from "@/components/printing-screen";
import { Button } from "@/components/ui/button";
import { CHAPTERS, QUESTIONS, questionByKey } from "@/content/questions";
import {
  MAX_CHOICES,
  STEPS,
  canGoNext,
  choicesOf,
  nextStep,
  prevStep,
  questionsBefore,
  setNote,
  skipQuestion,
  stepLabel,
  toggleChoice,
  type Draft,
} from "@/lib/draft";
import { createResult } from "@/lib/api-client";
import { clearDraft, clearInvitedBy, loadDraft, loadInvitedBy, saveDraft, saveMine } from "@/lib/storage";

// ② 질문 화면 (기능명세서 F-03~F-06): 장 넘김 카드 3장 + 질문 25개, [이전]/[다음], 진행 막대, 자동 저장
const MSG_NEED = "하나 이상 고르거나 한마디를 적어 주세요";
const MSG_FULL = `${MAX_CHOICES}개까지 고를 수 있어요. 바꾸려면 하나를 먼저 빼 주세요`;
const LAST_STEP = STEPS.length - 1;

export function QuestionFlow() {
  const router = useRouter();
  const [draft, setDraftState] = useState<Draft | null>(null);
  const [full, setFull] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // 시작 화면에서 넘겨준 draft(브라우저 저장소)를 읽는다. 없으면 시작 화면으로 돌려보낸다.
  useEffect(() => {
    const d = loadDraft();
    if (!d) router.replace("/");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장소는 화면이 뜬 뒤에만 읽을 수 있다
    else setDraftState(d);
    // 결과로 넘어가도 이 화면은 숨겨진 채 남는다(cacheComponents). '저장 중'을 풀어야 다시 할 때 막히지 않는다
    return () => setSaving(false);
  }, [router]);

  if (!draft) return null;

  const setDraft = (d: Draft) => {
    setDraftState(d);
    saveDraft(d);
  };
  /** 이 draft(가려는 칸 포함)로 화면을 옮긴다 */
  const moveTo = (d: Draft) => {
    setFull(false);
    setDraft(d);
    window.scrollTo({ top: 0 });
  };
  const go = (step: number) => moveTo({ ...draft, step });

  const step = STEPS[draft.step];
  const done = questionsBefore(draft.step) + (step.kind === "question" ? 1 : 0);
  const progress = (
    <div
      role="progressbar"
      aria-label="진행"
      aria-valuemin={0}
      aria-valuemax={QUESTIONS.length}
      aria-valuenow={done}
      className="h-1 w-full overflow-hidden rounded-lg bg-[var(--ice)]"
    >
      <div className="h-full rounded-lg bg-[var(--point)] transition-[width]" style={{ width: `${(done / QUESTIONS.length) * 100}%` }} />
    </div>
  );

  if (step.kind === "chapter") {
    return (
      <main className="flex flex-1 flex-col gap-4">
        {progress}
        <ChapterCard part={step.part} onOpen={() => go(nextStep(draft.step))} />
      </main>
    );
  }

  const q = questionByKey(step.questionKey)!;
  const label = stepLabel(draft.step)!;
  const selected = choicesOf(draft, q.key);
  const hasNote = (draft.answers[q.key]?.note ?? "").trim() !== "";
  const message = full ? MSG_FULL : selected.length === 0 && !hasNote ? MSG_NEED : null;
  const isFirst = prevStep(draft.step) === draft.step;
  const isLast = draft.step === LAST_STEP;

  // F-07 [영수증 뽑기]: 저장 → 이 폰에 내 결과 기억 → 쓰던 답 지우기 → 내 편지로
  async function finish(d: Draft = draft!) {
    if (saving) return;
    setSaving(true);
    setSaveError(null);
    const startedAt = Date.now();
    const res = await createResult({
      nickname: d.nickname,
      answers: QUESTIONS.map((q) => ({
        questionKey: q.key,
        choiceKeys: d.answers[q.key]?.choiceKeys ?? [],
        note: d.answers[q.key]?.note ?? "",
      })),
      // F-12: [나도 해 보기]로 왔으면 그 편지와 비교 짝으로 연결한다
      ...(loadInvitedBy() ? { invitedByShareCode: loadInvitedBy()! } : {}),
    });
    if (!res.ok) {
      setSaving(false);
      setSaveError(res.message);
      return;
    }
    const remembered = saveMine({ shareCode: res.data.shareCode, ownerToken: res.data.ownerToken });
    clearDraft();
    clearInvitedBy();
    // 저장이 빨리 끝나도 영수증이 다 나올 때까지는 보여준다. 기억하기는 이미 끝나서 그사이 창을 닫아도 괜찮다
    const url = `/r/${res.data.shareCode}${remembered ? "" : "?remember=no"}`;
    router.prefetch(url);
    await new Promise((r) => setTimeout(r, Math.max(0, PRINT_MS - (Date.now() - startedAt))));
    router.push(url);
  }

  return (
    <main className="flex flex-1 flex-col items-center gap-6 text-center">
      {saving && <PrintingScreen message="영수증을 뽑고 있어요…" />}
      {progress}
      <p className="text-xs font-semibold tracking-wider text-muted-foreground tabular-nums">
        {CHAPTERS[label.part].title} · {label.index} / {label.total}
      </p>
      <h1 className="text-2xl leading-snug font-extrabold tracking-tight text-balance">{q.title}</h1>
      {q.kind !== "text" && (
        <>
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
        </>
      )}
      <NoteInput
        key={q.key}
        writeOnly={q.kind === "text"}
        placeholder={q.notePlaceholder}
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
          role={full || saveError ? "alert" : undefined}
          className={full || saveError ? "text-xs font-medium text-destructive" : "text-xs text-muted-foreground"}
        >
          {saveError ?? message ?? " "}
        </p>
        <button
          type="button"
          disabled={saving}
          onClick={() => {
            // 고른 것·한마디를 비우고 넘어간다. 마지막 질문이면 바로 영수증을 뽑는다
            const d = skipQuestion(draft, q.key);
            if (isLast) {
              setDraft(d);
              void finish(d);
            } else moveTo({ ...d, step: nextStep(draft.step) });
          }}
          className="mx-auto mb-1 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          이 질문은 건너뛸래요
        </button>
        <div className="flex w-full gap-2">
          {!isFirst && (
            <Button
              type="button"
              variant="outline"
              onClick={() => go(prevStep(draft.step))}
              className="h-13 rounded-lg px-6 text-base font-bold"
            >
              이전
            </Button>
          )}
          <Button
            type="button"
            disabled={saving || !canGoNext(draft)}
            onClick={() => (isLast ? finish() : go(nextStep(draft.step)))}
            className="h-13 flex-1 rounded-lg text-base font-bold"
          >
            {!isLast ? "다음" : saving ? "영수증을 뽑고 있어요…" : saveError ? "다시 시도" : "영수증 뽑기"}
          </Button>
        </div>
      </div>
    </main>
  );
}
