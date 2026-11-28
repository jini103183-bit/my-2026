import { questionByKey } from "@/content/questions";
import { compareResults } from "@/lib/compare";
import type { ResultView } from "@/lib/result-view";

// 비교 상자 (docs/기능명세서.md F-13, 디자인.md 4항: 편지 두 장을 겹친 모양)
const MSG_NONE = "이번엔 겹치는 답이 없었어요. 서로 다른 한 해를 보냈네요.";

function labels(questionKey: string, choiceKeys: string[]): string {
  const q = questionByKey(questionKey);
  return choiceKeys.map((k) => q?.choices.find((c) => c.key === k)?.label ?? "").filter(Boolean).join(", ");
}

export function CompareBox({ a, b }: { a: ResultView; b: ResultView }) {
  const { same, diffs } = compareResults(a, b);
  const title = `${a.nickname} & ${b.nickname}`;
  return (
    <div className="relative">
      <div aria-hidden="true" className="absolute inset-0 translate-x-1.5 translate-y-1.5 rotate-1 rounded-2xl border bg-[var(--ice)]" />
      <section aria-label={title} className="relative flex flex-col gap-4 rounded-2xl border bg-white p-5 text-left">
        <h2 className="text-lg font-extrabold">{title}</h2>

        {same.length > 0 ? (
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-bold">🤝 둘 다 고른 것</h3>
            <ul aria-label="🤝 둘 다 고른 것" className="flex flex-col gap-1.5 text-sm">
              {same.map((s) => (
                <li key={s.questionKey} className="flex flex-col">
                  <span className="text-xs text-muted-foreground">{questionByKey(s.questionKey)?.promptLabel}</span>
                  <mark className="w-fit bg-[linear-gradient(transparent_55%,var(--sky)_55%)] bg-transparent font-bold text-foreground">
                    {labels(s.questionKey, s.choiceKeys)}
                  </mark>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-sm">{MSG_NONE}</p>
        )}

        {diffs.length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-bold">↔ 서로 다른 것</h3>
            <ul aria-label="↔ 서로 다른 것" className="flex flex-col gap-2 text-sm">
              {diffs.map((d) => (
                <li key={d.questionKey} className="flex flex-col">
                  <span className="text-xs text-muted-foreground">{questionByKey(d.questionKey)?.promptLabel}</span>
                  <span>
                    {a.nickname}: {labels(d.questionKey, d.a)}
                  </span>
                  <span>
                    {b.nickname}: {labels(d.questionKey, d.b)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}

/** 비교한 사람이 아직 없을 때 (T-26) */
export function CompareEmpty() {
  return (
    <p className="rounded-2xl border border-dashed bg-white/80 p-5 text-center text-sm text-muted-foreground">
      링크를 보내서 같이 해보면 여기에 비교가 생겨요
    </p>
  );
}
