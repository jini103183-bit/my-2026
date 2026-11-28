import { QUESTIONS } from "@/content/questions";
import { resolveAnswers, type ResultView } from "@/lib/result-view";

// "답 모두 보기" (docs/기능명세서.md F-09): 질문 20개의 고른 답, 한마디는 따옴표로. 처음에는 접혀 있다.
export function AllAnswers({ result }: { result: ResultView }) {
  const answers = resolveAnswers(result);
  return (
    <details data-testid="all-answers" className="group rounded-2xl border bg-white/90 p-4 text-left">
      <summary className="cursor-pointer text-sm font-bold select-none">답 모두 보기</summary>
      <ol className="mt-3 flex flex-col gap-2.5 text-sm">
        {QUESTIONS.map((q) => {
          const a = answers.get(q.key);
          return (
            <li key={q.key} className="flex flex-col">
              <span className="text-xs text-muted-foreground">{q.promptLabel}</span>
              <span className="font-semibold">{a ? a.choices.map((c) => c.label).join(", ") : "—"}</span>
              {a?.note && <span className="text-muted-foreground">“{a.note}”</span>}
            </li>
          );
        })}
      </ol>
    </details>
  );
}
