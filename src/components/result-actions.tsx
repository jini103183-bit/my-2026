"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AiPromptButton } from "@/components/ai-prompt-button";
import { CompareEmpty } from "@/components/compare-box";
import { ShareDialog } from "@/components/share-dialog";
import { TalkBox } from "@/components/talk-box";
import { Button } from "@/components/ui/button";
import { loadMine, saveInvitedBy } from "@/lib/storage";
import { decideView, type ResultViewKind } from "@/lib/view";

/**
 * 결과 화면에서 "누가 어느 폰으로 보느냐"에 따라 달라지는 부분 (기능명세서 F-08, 화면흐름도 ③-가/③-나/③-다).
 * 이 폰에 기억된 내 결과는 화면이 뜬 뒤에만 읽을 수 있어서, 그 전에는 이 부분을 그리지 않는다.
 */
export function ResultActions({
  shareCode,
  nickname,
  talk,
  prompt,
  compare,
  letter,
  rest,
}: {
  shareCode: string;
  nickname: string;
  talk: string[];
  prompt: string;
  /** ③-가에서 보여줄 비교 상자 (없으면 빈 안내). 16단계에서 실제 비교 목록으로 바뀐다. */
  compare: ReactNode | null;
  letter: ReactNode;
  rest: ReactNode;
}) {
  const router = useRouter();
  const [view, setView] = useState<ResultViewKind | null>(null);
  const [myCode, setMyCode] = useState<string | null>(null);

  useEffect(() => {
    const mine = loadMine();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장소는 화면이 뜬 뒤에만 읽을 수 있다
    setView(decideView(shareCode, mine));
    setMyCode(mine?.shareCode ?? null);
  }, [shareCode]);

  return (
    <>
      {letter}
      {view === "mine" && <AiPromptButton prompt={prompt} />}
      {view && (
        <TalkBox title={view === "mine" ? "💬 이런 질문을 받을 수 있어요" : `💬 ${nickname}에게 물어봐 주세요`} questions={talk} />
      )}
      {view === "mine" && (compare ?? <CompareEmpty />)}
      {rest}
      {view === "mine" && <ShareDialog shareCode={shareCode} nickname={nickname} />}
      {view === "other-with-mine" && myCode && (
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(`/r/${myCode}`)}
          className="h-13 w-full rounded-full bg-white text-base font-bold"
        >
          내 편지 보기
        </Button>
      )}
      {view === "other-only" && (
        <Button
          type="button"
          // F-12: 지금 보고 있는 편지를 "초대한 사람"으로 기억하고 시작 화면으로
          onClick={() => {
            saveInvitedBy(shareCode);
            router.push("/");
          }}
          className="h-13 w-full rounded-full text-base font-bold shadow-[0_6px_14px_rgba(31,42,68,0.18)]"
        >
          나도 답장 쓰기
        </Button>
      )}
    </>
  );
}
