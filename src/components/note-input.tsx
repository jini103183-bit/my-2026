"use client";

import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { NOTE_MAX } from "@/lib/draft";

// F-05 한마디 덧붙이기. 문구는 docs/기능명세서.md F-05 그대로.
const MSG_TOO_LONG = "한 줄(40자)까지 적을 수 있어요";

/**
 * 질문이 바뀌면 부모가 key를 바꿔 새로 그린다.
 * 한글 조합 중에는 화면에만 그대로 두고, 조합이 끝나거나 일반 입력일 때 onCommit으로 넘긴다.
 * onCommit은 40자로 자른 값과 잘렸는지를 돌려준다.
 */
export function NoteInput({
  initial,
  onCommit,
  writeOnly = false,
  placeholder,
}: {
  initial: string;
  onCommit: (raw: string) => { value: string; tooLong: boolean };
  /** 고르는 답 없이 직접 쓰기만 하는 질문 */
  writeOnly?: boolean;
  /** 이 질문만의 칸 안내 (없으면 기본 문구) */
  placeholder?: string;
}) {
  const [text, setText] = useState(initial);
  const [tooLong, setTooLong] = useState(false);
  const composing = useRef(false);

  function accept(raw: string) {
    if (composing.current) {
      setText(raw);
      return;
    }
    const r = onCommit(raw);
    setText(r.value);
    setTooLong(r.tooLong);
  }

  return (
    <div className="flex w-full flex-col gap-1.5 text-left">
      <label htmlFor="note" className="text-sm font-semibold">
        {writeOnly ? "직접 적어 주세요" : "한마디 덧붙이기"}{" "}
        {!writeOnly && <span className="font-normal text-muted-foreground">(선택)</span>}
      </label>
      <Input
        id="note"
        name="note"
        autoComplete="off"
        placeholder={placeholder ?? (writeOnly ? "직접 적어 보세요" : "나에게 남기고 싶은 한마디를 적어 보세요")}
        value={text}
        aria-invalid={tooLong || undefined}
        aria-describedby="note-hint"
        onChange={(e) => accept(e.target.value)}
        onCompositionStart={() => {
          composing.current = true;
        }}
        onCompositionEnd={(e) => {
          composing.current = false;
          accept(e.currentTarget.value);
        }}
        onBlur={(e) => accept(e.currentTarget.value)}
        className="h-11 rounded-md bg-white px-4 text-sm"
      />
      <p
        id="note-hint"
        role={tooLong ? "alert" : undefined}
        className={
          tooLong
            ? "flex justify-between text-xs font-medium text-destructive"
            : "flex justify-between text-xs text-muted-foreground"
        }
      >
        {/* 한마디는 링크를 받은 사람도 영수증에서 본다 (docs/권한정책.md) — 칸 문구가 '나를 위한 말'로 바뀌어도 알려 둔다 */}
        <span>{tooLong ? MSG_TOO_LONG : "링크를 받은 사람도 볼 수 있어요"}</span>
        <span className="tabular-nums">
          {Array.from(text).length} / {NOTE_MAX}
        </span>
      </p>
    </div>
  );
}
