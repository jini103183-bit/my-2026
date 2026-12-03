"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { emptyDraft } from "@/lib/draft";
import { limitNickname, normalizeNickname } from "@/lib/nickname";
import { getResult } from "@/lib/api-client";
import { startBgm } from "@/lib/bgm";
import { josa } from "@/lib/josa";
import { clearDraft, clearInvitedBy, loadDraft, loadInvitedBy, loadMine, saveDraft } from "@/lib/storage";

// F-01 닉네임 입력하고 시작하기. 문구는 docs/기능명세서.md F-01 그대로.
const HINT = "기록 맨 위에 찍혀요. 10자까지.";
const MSG_EMPTY = "부를 이름을 적어 주세요";
const MSG_TOO_LONG = "10자까지 적을 수 있어요";

export function StartForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [tooLong, setTooLong] = useState(false);
  const composing = useRef(false);
  const [hasDraft, setHasDraft] = useState(false);
  const [mineCode, setMineCode] = useState<string | null>(null);
  const [inviter, setInviter] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // F-06 이어하기: 하던 질문이 있으면 알려 준다
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장소는 화면이 뜬 뒤에만 읽을 수 있다
    setHasDraft(loadDraft() !== null);
    setMineCode(loadMine()?.shareCode ?? null);
    // F-14: 편지를 지우고 돌아왔을 때 안내
    const deleted = new URLSearchParams(window.location.search).get("deleted");
    if (deleted) setNotice(deleted === "already" ? "이미 지워진 기록이에요" : "기록을 지웠어요");
  }, []);

  // F-12: [나도 해 보기]로 왔으면 누가 보낸 질문인지 알려 준다. 그 편지가 없어졌으면 조용히 잊는다 (T-45).
  useEffect(() => {
    const code = loadInvitedBy();
    if (!code) return;
    let alive = true;
    void getResult(code).then((r) => {
      if (!alive) return;
      if (r.ok) setInviter(r.data.nickname);
      else if (r.error === "NOT_FOUND") clearInvitedBy();
    });
    return () => {
      alive = false;
    };
  }, []);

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

  const { value: nickname, error } = normalizeNickname(value);
  const showEmpty = value.length > 0 && error === "EMPTY";
  const message = tooLong ? MSG_TOO_LONG : showEmpty ? MSG_EMPTY : HINT;
  const isError = tooLong || showEmpty;

  function start() {
    if (error === "EMPTY") return;
    // 새로 시작: 장 넘김 카드 1부터. 저장소가 막혀 있어도 같은 화면 안에서는 이어진다(T-42).
    saveDraft(emptyDraft(nickname));
    startBgm();
    router.push("/q");
  }

  return (
    <>
    {notice && (
      <p role="status" className="mt-8 w-full rounded-md border bg-white/90 px-4 py-3 text-center text-sm font-semibold">
        {notice}
      </p>
    )}
    {inviter && (
      <p className="mt-8 w-full rounded-md bg-[var(--ice)] px-4 py-3 text-center text-sm font-semibold">
        ✉ {josa(inviter, "이/가")} 보낸 질문이에요
      </p>
    )}
    {hasDraft && (
      <div className="mt-8 flex w-full flex-col gap-3 rounded-md border bg-white/90 p-4 text-left">
        <p className="text-sm font-semibold">하던 질문이 있어요.</p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              clearDraft();
              setHasDraft(false);
            }}
            className="h-11 flex-1 rounded-lg font-bold"
          >
            처음부터 쓰기
          </Button>
          <Button
            type="button"
            onClick={() => {
              startBgm();
              router.push("/q");
            }}
            className="h-11 flex-1 rounded-lg font-bold"
          >
            이어서 쓰기
          </Button>
        </div>
      </div>
    )}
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
        placeholder="예: 김이름"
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
        className="h-12 rounded-md bg-white px-4 text-base"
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
        className="mt-2 h-13 w-full rounded-lg text-base font-bold"
      >
        시작하기
      </Button>
      {mineCode && (
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(`/r/${mineCode}`)}
          className="h-12 w-full rounded-lg text-base font-bold"
        >
          내 기록 보기
        </Button>
      )}
    </form>
    </>
  );
}
