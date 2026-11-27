"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { limitNickname, normalizeNickname } from "@/lib/nickname";

// F-01 닉네임 입력하고 시작하기. 문구는 docs/기능명세서.md F-01 그대로.
const HINT = "편지 제목에 쓰여요. 10자까지.";
const MSG_EMPTY = "부를 이름을 적어 주세요";
const MSG_TOO_LONG = "10자까지 적을 수 있어요";

export function StartForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [tooLong, setTooLong] = useState(false);
  const composing = useRef(false);

  // 한글 조합 중에는 자르지 않는다. 조합이 끝나거나 일반 입력일 때만 10자로 자른다.
  function accept(raw: string) {
    if (composing.current) {
      setValue(raw);
      return;
    }
    const { value: limited, cut } = limitNickname(raw);
    setValue(limited);
    setTooLong(cut);
  }

  const { error } = normalizeNickname(value);
  const showEmpty = value.length > 0 && error === "EMPTY";
  const message = tooLong ? MSG_TOO_LONG : showEmpty ? MSG_EMPTY : HINT;
  const isError = tooLong || showEmpty;

  function start() {
    if (error === "EMPTY") return;
    // 닉네임 보관은 7단계(이어하기)에서 브라우저 저장소로 붙인다. 지금은 화면 이동만.
    router.push("/q");
  }

  return (
    <form
      className="mt-10 flex w-full flex-col gap-3 text-left"
      onSubmit={(e) => {
        e.preventDefault();
        start();
      }}
    >
      <label htmlFor="nickname" className="text-sm font-semibold">
        부를 이름
      </label>
      <Input
        id="nickname"
        name="nickname"
        placeholder="예: 하늘"
        autoComplete="off"
        value={value}
        aria-invalid={isError || undefined}
        aria-describedby="nickname-hint"
        onChange={(e) => accept(e.target.value)}
        onCompositionStart={() => {
          composing.current = true;
        }}
        onCompositionEnd={(e) => {
          composing.current = false;
          accept(e.currentTarget.value);
        }}
        onBlur={(e) => accept(e.currentTarget.value)}
        className="h-12 rounded-2xl bg-white px-4 text-base"
      />
      <p
        id="nickname-hint"
        role={isError ? "alert" : undefined}
        className={isError ? "text-xs font-medium text-destructive" : "text-xs text-muted-foreground"}
      >
        {message}
      </p>
      <Button
        type="submit"
        disabled={error === "EMPTY"}
        className="mt-2 h-13 w-full rounded-full text-base font-bold shadow-[0_6px_14px_rgba(31,42,68,0.18)]"
      >
        편지 쓰기 시작
      </Button>
    </form>
  );
}
