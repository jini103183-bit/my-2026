import { notFound } from "next/navigation";
import { AiPromptButton } from "@/components/ai-prompt-button";
import { AllAnswers } from "@/components/all-answers";
import { CompareBox, CompareEmpty } from "@/components/compare-box";
import { Letter } from "@/components/letter";
import { ShareDialog } from "@/components/share-dialog";
import { TalkBox } from "@/components/talk-box";
import { fakeResult } from "@/lib/fake-results";
import { buildLetter } from "@/lib/letter";
import { buildPrompt } from "@/lib/prompt";
import { pickTalkQuestions } from "@/lib/talk";

// ③ 결과 화면 (기능명세서 F-08~F-10). 8단계: 가짜 데이터(fake-*)로만 그린다.
// 실제 결과 불러오기와 ③-가/나/다 고르기는 13단계에서, 비교 상자(F-13)는 9단계에서 붙었다. 그 전까지 ?view=other로 남이 보는 제목을 확인한다.
export default async function ResultPage(props: PageProps<"/r/[shareCode]">) {
  const { shareCode } = await props.params;
  const { view, compare } = await props.searchParams;
  const result = fakeResult(shareCode);
  if (!result) notFound();

  const mine = view !== "other";
  // 9단계 가짜 데이터 확인용: ?compare=fake-byeol (16단계에서 실제 비교 목록으로 바뀐다)
  const other = typeof compare === "string" ? fakeResult(compare) : null;
  const talkTitle = mine ? "💬 이런 질문을 받을 수 있어요" : `💬 ${result.nickname}에게 물어봐 주세요`;

  return (
    <main className="flex flex-1 flex-col gap-6">
      <Letter letter={buildLetter(result)} />
      {mine && <AiPromptButton prompt={buildPrompt(result)} />}
      <TalkBox title={talkTitle} questions={pickTalkQuestions(result)} />
      {other ? <CompareBox a={result} b={other} /> : mine && <CompareEmpty />}
      <AllAnswers result={result} />
      <p className="text-center text-xs text-muted-foreground">결과는 만든 날로부터 6개월 뒤 자동으로 지워져요</p>
      {mine && <ShareDialog shareCode={result.shareCode} nickname={result.nickname} />}
    </main>
  );
}
