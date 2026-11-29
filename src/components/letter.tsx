import { Fragment, type ReactNode } from "react";
import { CHAPTERS, QUESTIONS, type Part } from "@/content/questions";
import type { Letter as LetterData } from "@/lib/letter";
import { resolveAnswers, type ResultView } from "@/lib/result-view";

// 결과 영수증 (docs/디자인.md 3·4항, 기능명세서 F-09)
// 머리(상점·날짜·손님) → 품목(고른 답 25개, 한마디는 메모) → 합계(1번 답) → 점원 한마디(코멘트 편지, 형광펜) → 바코드

const PARTS: Part[] = ["year", "next", "me"];

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** 문장 속 고른 답 문구에 하늘색 형광펜을 칠한다 */
function highlight(text: string, marks: string[]): ReactNode {
  const uniq = [...new Set(marks)].filter(Boolean).sort((a, b) => b.length - a.length);
  if (uniq.length === 0) return text;
  const parts = text.split(new RegExp(`(${uniq.map(escapeRegExp).join("|")})`, "g"));
  return parts.map((p, i) =>
    uniq.includes(p) ? (
      <mark key={i} className="bg-[linear-gradient(transparent_55%,var(--sky)_55%)] bg-transparent px-0.5 font-bold text-foreground">
        {p}
      </mark>
    ) : (
      <Fragment key={i}>{p}</Fragment>
    ),
  );
}

/** "2026.12.20 21:14" (한국 시간) */
function stampOf(iso: string): string {
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const v = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${v("year")}.${v("month")}.${v("day")} ${v("hour")}:${v("minute")}`;
}

function Row({ left, right, className }: { left: ReactNode; right: ReactNode; className?: string }) {
  return (
    <div className={`flex items-baseline justify-between gap-3 ${className ?? ""}`}>
      <span className="shrink-0">{left}</span>
      <span className="min-w-0 text-right break-all">{right}</span>
    </div>
  );
}

export function Letter({ result, letter }: { result: ResultView; letter: LetterData }) {
  const answers = resolveAnswers(result);
  const first = answers.get(QUESTIONS[0].key);
  let no = 0;
  return (
    <article aria-label={`${letter.to}의 2026 영수증`} className="flex flex-col gap-4 text-left text-sm">
      <header className="flex flex-col items-center gap-1 text-center">
        <p className="text-[11px] tracking-[0.3em] text-muted-foreground">RECEIPT</p>
        <p className="text-xl font-bold">나의 2026 상점</p>
        <p className="text-xs text-muted-foreground">연말 정산 영수증</p>
      </header>

      <div className="receipt-dash" />
      <div className="flex flex-col gap-1 text-xs">
        <Row left="일시" right={stampOf(result.createdAt)} />
        <Row left="손님" right={<span className="text-base font-bold">{letter.to}</span>} />
        <Row left="No." right={result.shareCode} />
      </div>
      <div className="receipt-dash" />

      {PARTS.map((part) => (
        <section key={part} aria-label={CHAPTERS[part].title} className="flex flex-col gap-2.5">
          <h3 className="text-xs font-bold text-[var(--point)]">[{CHAPTERS[part].title}]</h3>
          <ol data-testid="receipt-items" className="flex flex-col gap-2.5">
            {QUESTIONS.filter((q) => q.part === part).map((q) => {
              no++;
              const a = answers.get(q.key);
              return (
                <li key={q.key} className="grid grid-cols-[2.2ch_1fr] gap-x-2">
                  <span className="text-xs text-muted-foreground tabular-nums">{String(no).padStart(2, "0")}</span>
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground">{q.promptLabel}</span>
                    <span className="self-end text-right font-bold">{a ? a.choices.map((c) => c.label).join(", ") : "—"}</span>
                    {a?.note && (
                      <span data-testid="photo-note" className="self-end text-right text-xs text-[var(--point)]">
                        ✎ “{a.note}”
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      <div className="receipt-dash" />
      <div className="relative">
        <Row
          left={<span className="font-bold">TOTAL</span>}
          right={<span className="text-xl font-bold text-[var(--point)]">{first ? first.choices.map((c) => c.label).join(" + ") : "—"}</span>}
        />
        <p className="mt-1 text-right text-[11px] text-muted-foreground">올해를 한 단어로 정산하면</p>
        <span
          data-testid="stamp"
          aria-hidden="true"
          className="absolute top-8 left-1 -rotate-12 rounded-sm border-2 border-[var(--point)] px-2 py-0.5 text-xs font-bold tracking-widest text-[var(--point)] opacity-85"
        >
          정산 완료
        </span>
      </div>
      <div className="receipt-dash" />

      <section aria-label="점원 한마디" className="flex flex-col gap-3">
        <h3 className="text-xs font-bold text-[var(--point)]">[점원 한마디]</h3>
        <p className="text-base font-bold">{letter.to}에게</p>
        {letter.paragraphs.map((p, i) => (
          <p key={i} data-testid="letter-paragraph" className="leading-[1.9]">
            {p.map((s, j) => (
              <Fragment key={s.questionKey}>
                {j > 0 && " "}
                {highlight(s.text, s.marks)}
              </Fragment>
            ))}
          </p>
        ))}
      </section>

      <div className="receipt-dash" />
      <footer className="flex flex-col items-center gap-2 pt-1 text-center">
        <div className="barcode w-full max-w-64" aria-hidden="true" />
        <p className="text-[11px] tracking-widest">#{result.shareCode}#</p>
        <p className="text-xs font-bold">THANK YOU · From. {letter.from}</p>
      </footer>
    </article>
  );
}
