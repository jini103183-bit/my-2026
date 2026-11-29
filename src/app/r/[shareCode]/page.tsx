import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CompareBox } from "@/components/compare-box";
import { Letter } from "@/components/letter";
import { ResultActions } from "@/components/result-actions";
import { getDb } from "@/db/client";
import { fakeResult } from "@/lib/fake-results";
import { buildLetter } from "@/lib/letter";
import { buildPrompts } from "@/lib/prompt";
import { pickTalkQuestions } from "@/lib/talk";
import { SHARE_CODE_RE } from "@/server/handlers/get-result";
import { getResult } from "@/server/results";

// ③ 결과 화면 (기능명세서 F-08~F-11, F-15). 영수증과 답은 여기서, 보는 사람에 따라 달라지는 부분은 ResultActions에서.
export default async function ResultPage(props: PageProps<"/r/[shareCode]">) {
  const { shareCode } = await props.params;
  const { compare, remember } = await props.searchParams;
  // fake-*는 화면 확인용 가짜 데이터, 그 밖에는 저장된 편지(형식이 맞을 때만 DB를 본다)
  const fake = fakeResult(shareCode);
  let result = fake;
  if (!fake && SHARE_CODE_RE.test(shareCode)) {
    // 저장된 편지는 요청마다 DB에서 읽는다 (미리 그려 두지 않는다)
    await connection();
    result = await getResult(await getDb(), shareCode);
  }
  if (!result) notFound();

  // 9단계 가짜 데이터 확인용: ?compare=fake-byeol (16단계에서 실제 비교 목록으로 바뀐다)
  const other = typeof compare === "string" ? fakeResult(compare) : null;

  return (
    <main className="flex flex-1 flex-col gap-8">
      {remember === "no" && (
        <p role="alert" className="rounded-md border border-destructive/40 bg-white p-3 text-center text-xs text-destructive">
          이 브라우저에서는 내 결과를 기억하지 못해요. 링크를 꼭 저장해 두세요.
        </p>
      )}
      <ResultActions
        result={result}
        shareCode={result.shareCode}
        nickname={result.nickname}
        talk={pickTalkQuestions(result)}
        prompts={buildPrompts(result)}
        compare={other ? <CompareBox a={result} b={other} /> : null}
        letter={{
          mine: <Letter result={result} letter={buildLetter(result)} view="mine" />,
          other: <Letter result={result} letter={buildLetter(result)} view="other" />,
        }}
        rest={
<p className="text-center text-xs text-muted-foreground">결과는 만든 날로부터 30일 뒤 자동으로 지워져요</p>
        }
      />
    </main>
  );
}
