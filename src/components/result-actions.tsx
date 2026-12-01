"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AiPromptButton } from "@/components/ai-prompt-button";
import { CompareBox, CompareEmpty } from "@/components/compare-box";
import { SaveImageButton } from "@/components/save-image-button";
import { ShareDialog } from "@/components/share-dialog";
import { TalkBox } from "@/components/talk-box";
import { Button } from "@/components/ui/button";
import { createPair, getComparisons, getResult } from "@/lib/api-client";
import type { ResultView } from "@/lib/result-view";
import type { PromptTheme } from "@/lib/prompt";
import { loadMine, saveInvitedBy } from "@/lib/storage";
import { decideView, type ResultViewKind } from "@/lib/view";

/**
 * 결과 화면에서 "누가 어느 폰으로 보느냐"에 따라 달라지는 부분 (기능명세서 F-08, 화면흐름도 ③-가/③-나/③-다).
 * 이 폰에 기억된 내 결과는 화면이 뜬 뒤에만 읽을 수 있어서, 그 전에는 이 부분을 그리지 않는다.
 */
const REAL_CODE = /^[a-z0-9]{12}$/;

export function ResultActions({
  result,
  shareCode,
  nickname,
  talk,
  prompts,
  compare,
  letter,
  rest,
}: {
  result: ResultView;
  shareCode: string;
  nickname: string;
  talk: string[];
  prompts: Record<PromptTheme, string>;
  /** ③-가에서 보여줄 비교 상자 (없으면 빈 안내). 16단계에서 실제 비교 목록으로 바뀐다. */
  compare: ReactNode | null;
  /** 내가 볼 때(나에게 보내는 말)와 남이 볼 때(고른 답 목록) 다르게 보이는 영수증 */
  letter: { mine: ReactNode; other: ReactNode };
  rest: ReactNode;
}) {
  const router = useRouter();
  const [view, setView] = useState<ResultViewKind | null>(null);
  const [myCode, setMyCode] = useState<string | null>(null);
  // ③-나: 내 결과와 이 결과를 짝으로 만들고(A-04) 내 결과를 불러와 비교한다 (F-08, F-13)
  const [myResult, setMyResult] = useState<ResultView | null>(null);
  const [pairFailed, setPairFailed] = useState(false);
  // ③-가: 내 비교 목록(A-03). null = 아직 불러오는 중
  const [partners, setPartners] = useState<ResultView[] | null>(null);

  useEffect(() => {
    const mine = loadMine();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장소는 화면이 뜬 뒤에만 읽을 수 있다
    setView(decideView(shareCode, mine));
    setMyCode(mine?.shareCode ?? null);
    if (!mine) return;
    let alive = true;
    if (mine.shareCode === shareCode) {
      // 저장된 편지만 비교 목록이 있다 (fake-* 확인용 편지는 서버가 준 compare만 쓴다)
      if (!REAL_CODE.test(shareCode)) {
        setPartners([]);
        return;
      }
      void getComparisons(mine).then((r) => {
        if (!alive) return;
        if (r.ok) setPartners(r.data.partners);
        else setPairFailed(true);
      });
      return () => {
        alive = false;
      };
    }
    void (async () => {
      const paired = await createPair(mine, shareCode);
      const me = paired.ok ? await getResult(mine.shareCode) : null;
      if (!alive) return;
      if (me?.ok) setMyResult(me.data);
      else setPairFailed(true);
    })();
    return () => {
      alive = false;
    };
  }, [shareCode]);

  return (
    <>
      {view === "mine" ? letter.mine : view ? letter.other : null}
      {view === "mine" && (
        <div className="grid grid-cols-2 gap-3">
          <SaveImageButton nickname={nickname} />
          <ShareDialog shareCode={shareCode} nickname={nickname} />
        </div>
      )}
      {view === "mine" && <AiPromptButton prompts={prompts} />}
      {view && (
        <TalkBox title={view === "mine" ? "💬 이런 이야기를 함께 나눠 봐요" : `💬 ${nickname}에게 물어봐 주세요`} questions={talk} />
      )}
      {view === "mine" &&
        (compare ??
          (partners === null ? null : partners.length === 0 ? (
            <CompareEmpty />
          ) : (
            partners.map((p) => <CompareBox key={p.shareCode} a={result} b={p} />)
          )))}
      {view === "other-with-mine" && myResult && <CompareBox a={myResult} b={result} />}
      {view !== "other-only" && view !== null && pairFailed && (
        <p className="rounded-md border border-dashed bg-white/80 p-5 text-center text-sm text-muted-foreground">
          비교를 불러오지 못했어요.
        </p>
      )}
      {rest}
      {view === "other-with-mine" && myCode && (
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(`/r/${myCode}`)}
          className="h-13 w-full rounded-lg text-base font-bold"
        >
          내 기록 보기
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
          className="h-13 w-full rounded-lg text-base font-bold"
        >
          나도 해 보기
        </Button>
      )}
    </>
  );
}
