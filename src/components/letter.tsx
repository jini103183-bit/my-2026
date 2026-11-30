import { Fragment, type ReactNode } from "react";
import { CHAPTERS, PART_ORDER, QUESTIONS, type Part } from "@/content/questions";
import type { Letter as LetterData } from "@/lib/letter";
import { resolveAnswers, type ResultView } from "@/lib/result-view";

// 결과 영수증 (docs/디자인.md 3·4항, 기능명세서 F-09)
// 영수증은 모양만 빌린다. 말은 상업적이지 않게 (상점·손님·TOTAL 같은 말은 쓰지 않음)
// 머리(날짜·이름) → 품목(고른 답 25개, 한마디는 메모) → 올해의 한 단어 + 웃는 얼굴 도장 → 나에게 보내는 말(형광펜) → 바코드

const PARTS: Part[] = PART_ORDER;
const PART_EN: Record<Part, string> = {
  year: "CHAPTER 01",
  me: "CHAPTER 02",
  next: "CHAPTER 03",
};

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** 문장 속 고른 답 문구에 하늘색 형광펜을 칠한다 */
function highlight(text: string, marks: string[]): ReactNode {
  const uniq = [...new Set(marks)]
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  if (uniq.length === 0) return text;
  const parts = text.split(
    new RegExp(`(${uniq.map(escapeRegExp).join("|")})`, "g"),
  );
  return parts.map((p, i) =>
    uniq.includes(p) ? (
      <mark
        key={i}
        className="bg-[linear-gradient(transparent_55%,var(--sky)_55%)] bg-transparent px-0.5 font-bold text-foreground"
      >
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

function Row({
  left,
  right,
  className,
}: {
  left: ReactNode;
  right: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex items-baseline justify-between gap-3 ${className ?? ""}`}
    >
      <span className="shrink-0">{left}</span>
      <span className="min-w-0 text-right break-all">{right}</span>
    </div>
  );
}

// 웃는 얼굴 도장: 영수증 프린터로 찍힌 듯한 픽셀 그림 (11×11 꽉 찬 얼굴, 눈·입은 비움, 군데군데 잉크가 빠진 칸)
const SMILE = [
  "...XXXXX...",
  ".XXXXXXXXX.",
  ".XXXXXXXXX.",
  "XXX.XXX.XXX",
  "XXX.XXX.XXX",
  "XXXXXXXXXXX",
  "X.XXXXXXX.X",
  "XX.XXXXX.XX",
  ".XX.....XX.",
  ".XXXXXXXXX.",
  "...XXXXX...",
];
const WORN = new Set(["0,3", "9,9", "5,0", "10,6", "2,9"]); // 잉크가 덜 묻은 칸 (가장자리만)

function SmileStamp() {
  const cells = SMILE.flatMap((row, y) =>
    [...row].flatMap((c, x) =>
      c === "X" && !WORN.has(`${y},${x}`) ? [[x, y] as const] : [],
    ),
  );
  return (
    <svg
      data-testid="stamp"
      aria-hidden="true"
      viewBox="-0.5 -0.5 12 12"
      shapeRendering="crispEdges"
      className="absolute top-10 left-4 h-[72px] w-[72px] text-[var(--point)] opacity-85 mix-blend-multiply"
    >
      {cells.map(([x, y]) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={1}
          height={1}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

/**
 * mine: 내가 볼 때 — 머리 → [TO ME] 나에게 보내는 말 → WORD OF THE YEAR (고른 답 목록은 숨김)
 * other: 남이 볼 때 — 머리 → 고른 답 목록 → WORD OF THE YEAR (나에게 보내는 말은 숨김)
 */
export function Letter({
  result,
  letter,
  view,
}: {
  result: ResultView;
  letter: LetterData;
  view: "mine" | "other";
}) {
  const answers = resolveAnswers(result);
  const first = answers.get(QUESTIONS[0].key);
  // 1번을 고르지 않고 한마디만 썼으면 그 말이 올해의 한 단어
  const wordOfYear = !first ? "—" : first.choices.length > 0 ? first.choices.map((c) => c.label).join(" + ") : `“${first.note}”`;
  let no = 0;
  return (
    <article
      aria-label={`${letter.to}의 2026 기록`}
      className="flex flex-col gap-6 text-left text-sm"
    >
      <header className="flex flex-col items-center gap-1.5 text-center">
        <p className="dot-print text-xs tracking-[0.3em] text-muted-foreground">
          2026.12
        </p>
        <p className="dot-print text-2xl">MY 2026</p>
        <p className="text-xs text-muted-foreground">올해를 남긴 기록</p>
      </header>

      <div className="receipt-dash" />
      <div className="flex flex-col gap-2 text-xs">
        <Row
          left={
            <span className="dot-print text-sm text-muted-foreground">
              DATE
            </span>
          }
          right={stampOf(result.createdAt)}
        />
        <Row
          left={
            <span className="dot-print text-sm text-muted-foreground">
              NAME
            </span>
          }
          right={<span className="text-base font-bold">{letter.to}</span>}
        />
      </div>
      <div className="receipt-dash" />

      {view === "mine" ? (
        <>
          <section
            aria-label="나에게 보내는 말"
            className="flex flex-col gap-4"
          >
            <h3 className="dot-print text-sm text-[var(--point)]">[ TO ME ]</h3>
            <p className="text-base font-bold">{letter.to}에게</p>
            {letter.paragraphs.map((p, i) => (
              <p key={i} data-testid="letter-paragraph" className="leading-[2]">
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
          <div className="relative min-h-36">
            <p className="dot-print text-base">WORD OF THE YEAR</p>
            <p className="mt-1 text-right text-xl font-bold text-[var(--point)]">
              {wordOfYear}
            </p>
            <SmileStamp />
          </div>
        </>
      ) : (
        <>
          {PARTS.map((part) => (
            <section
              key={part}
              aria-label={CHAPTERS[part].title}
              className="flex flex-col gap-3.5"
            >
              <h3 className="dot-print text-sm text-[var(--point)]">
                [ {PART_EN[part]} ]
              </h3>
              <ol data-testid="receipt-items" className="flex flex-col gap-4">
                {QUESTIONS.filter((q) => q.part === part).map((q) => {
                  no++;
                  const a = answers.get(q.key);
                  return (
                    <li
                      key={q.key}
                      className="grid grid-cols-[2.2ch_1fr] gap-x-2"
                    >
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {String(no).padStart(2, "0")}
                      </span>
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">
                          {q.promptLabel}
                        </span>
                        <span className="self-end text-right font-bold">
                          {!a ? (
                            <span className="dot-print text-sm text-muted-foreground">PASS</span> /* 건너뛴 질문 */
                          ) : a.choices.length > 0
                              ? a.choices.map((c) => c.label).join(", ")
                              : `“${a.note}”` /* 고르지 않고 한마디만 쓴 답 */
                          }
                        </span>
                        {a?.note && a.choices.length > 0 && (
                          <span
                            data-testid="photo-note"
                            className="self-end text-right text-xs text-[var(--point)]"
                          >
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
          <div className="relative min-h-36">
            <p className="dot-print text-base">WORD OF THE YEAR</p>
            <p className="mt-1 text-right text-xl font-bold text-[var(--point)]">
              {wordOfYear}
            </p>
            <SmileStamp />
          </div>
        </>
      )}
      <div className="receipt-dash" />
      <footer className="flex flex-col items-center gap-2.5 pt-1 text-center">
        <div className="barcode w-full max-w-64" aria-hidden="true" />
        <p className="text-[11px] tracking-widest">#{result.shareCode}#</p>
        <p className="dot-print text-base">FROM. MY 2026</p>
      </footer>
    </article>
  );
}
