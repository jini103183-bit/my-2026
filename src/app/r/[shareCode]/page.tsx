import { notFound } from "next/navigation";
import { AiPromptButton } from "@/components/ai-prompt-button";
import { AllAnswers } from "@/components/all-answers";
import { CompareBox, CompareEmpty } from "@/components/compare-box";
import { Letter } from "@/components/letter";
import { ShareDialog } from "@/components/share-dialog";
import { TalkBox } from "@/components/talk-box";
import { getDb } from "@/db/client";
import { fakeResult } from "@/lib/fake-results";
import { buildLetter } from "@/lib/letter";
import { buildPrompt } from "@/lib/prompt";
import { pickTalkQuestions } from "@/lib/talk";
import { getResult } from "@/server/results";

// ③ 결과 화면 (기능명세서 F-08~F-10). 8단계: 가짜 데이터(fake-*)로만 그린다.
// 실제 결과 불러오기와 ③-가/나/다 고르기는 13단계에서, 비교 상자(F-13)는 9단계에서 붙었다. 그 전까지 ?view=other로 남이 보는 제목을 확인한다.
export default async function ResultPage(props: PageProps<"/r/[shareCode]">) {
  const { shareCode } = await props.params;
  const { view, compare, remember } = await props.searchParams;
  // 가짜 데이터(fake-*)가 아니면 저장된 편지를 DB에서 읽는다 (12단계). ③-가/나/다 구분은 13단계.
  const result = fakeResult(shareCode) ?? (/^[a-z0-9]{12}$/.test(shareCode) ? await getResult(await getDb(), shareCode) : null);
  if (!result) notFound();

  const mine = view !== "other";
  // 9단계 가짜 데이터 확인용: ?compare=fake-byeol (16단계에서 실제 비교 목록으로 바뀐다)
  const other = typeof compare === "string" ? fakeResult(compare) : null;
  const talkTitle = mine ? "💬 이런 질문을 받을 수 있어요" : `💬 ${result.nickname}에게 물어봐 주세요`;

  return (
    <main className="flex flex-1 flex-col gap-6">
      {remember === "no" && (
        <p role="alert" className="rounded-2xl border border-destructive/40 bg-white p-3 text-center text-xs text-destructive">
          이 브라우저에서는 내 결과를 기억하지 못해요. 링크를 꼭 저장해 두세요.
        </p>
      )}
      <Letter letter={buildLetter(result)} />
      {mine && <AiPromptButton prompt={buildPrompt(result)} />}
      <TalkBox title={talkTitle} questions={pickTalkQuestions(result)} />
      {other ? <CompareBox a={result} b={other} /> : mine && <CompareEmpty />}
      <AllAnswers result={result} />
      <p className="text-center text-xs text-muted-foreground">결과는 만든 날로부터 30일 뒤 자동으로 지워져요</p>
      {mine && <ShareDialog shareCode={result.shareCode} nickname={result.nickname} />}
    </main>
  );
}
