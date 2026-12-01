import type { ReactNode } from "react";
import { resolveAnswers, type ResultView } from "@/lib/result-view";

// 결과 영수증 (2026-12-01 사용자 결정: 편지 대신 키워드 영수증 → 깊은 이야기는 AI 프롬프트로)
// 머리(날짜·이름) → 품목 6개 → WORD OF THE YEAR(1번 한 단어) + 웃는 얼굴 도장 (TOTAL 같은 상업적인 말은 쓰지 않음) → 1월 1일 0시의 노래 → 바코드
// 내가 볼 때와 남이 볼 때 같은 영수증이다.

/** 영수증 품목 6개 (C안): 이야기 나누기 좋은 답 — [질문 번호, 영수증에 찍힐 짧은 이름] */
export const RECEIPT_ITEMS: Array<[string, string]> = [
  ["y02_self", "스스로에게 자주 한 말"],
  ["y10_sentence", "2026년을 한 문장으로"],
  ["m12_charge", "방전됐을 때 충전법"],
  ["m15_cheer", "내게 필요한 응원"],
  ["n17_try", "2027년에 도전할 것"],
  ["n22_allow", "2027년에 허락할 것"],
];
const WORD_KEY = "y01_word";
const SONG_KEY = "n25_song";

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

function Row({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="shrink-0">{left}</span>
      <span className="min-w-0 text-right break-all">{right}</span>
    </div>
  );
}

// 웃는 얼굴 도장: 영수증 프린터로 찍힌 듯한 픽셀 그림 (11×11 꽉 찬 얼굴, 눈·입은 비움, 가장자리 몇 칸은 잉크가 빠짐)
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
const WORN = new Set(["0,3", "9,9", "5,0", "10,6", "2,9"]);

function SmileStamp() {
  const cells = SMILE.flatMap((row, y) =>
    [...row].flatMap((c, x) => (c === "X" && !WORN.has(`${y},${x}`) ? [[x, y] as const] : [])),
  );
  return (
    <svg
      data-testid="stamp"
      aria-hidden="true"
      viewBox="-0.5 -0.5 12 12"
      shapeRendering="crispEdges"
      className="h-12 w-12 shrink-0 text-[var(--point)] opacity-85 mix-blend-multiply"
    >
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="currentColor" />
      ))}
    </svg>
  );
}

export function Receipt({ result }: { result: ResultView }) {
  const answers = resolveAnswers(result);
  const textOf = (key: string): ReactNode => {
    const a = answers.get(key);
    if (!a) return <span className="dot-print text-sm text-muted-foreground">PASS</span>; // 건너뛴 질문
    return a.choices.length > 0 ? a.choices.map((c) => c.label).join(", ") : `“${a.note}”`; // 한마디만 쓴 답
  };
  const word = answers.get(WORD_KEY);
  const total = !word ? "—" : word.choices.length > 0 ? word.choices.map((c) => c.label).join(" + ") : `“${word.note}”`;
  const song = answers.get(SONG_KEY);
  const songText = song ? (song.choices[0]?.label ?? song.note) : null;

  return (
    <article data-receipt aria-label={`${result.nickname}의 2026 기록`} className="flex flex-col gap-5 text-left text-sm">
      <header className="flex flex-col items-center gap-1.5 text-center">
        <p className="dot-print text-xs tracking-[0.3em] text-muted-foreground">2026.12</p>
        <p className="dot-print text-2xl">BYE 2026</p>
        <p className="dot-print text-sm text-[var(--point)]">HI 2027</p>
        <p className="text-xs text-muted-foreground">올해를 남긴 기록</p>
      </header>

      <div className="receipt-dash" />
      <div className="flex flex-col gap-2 text-xs">
        <Row left={<span className="dot-print text-sm text-muted-foreground">DATE</span>} right={stampOf(result.createdAt)} />
        <Row left={<span className="dot-print text-sm text-muted-foreground">NAME</span>} right={<span className="text-base font-bold">{result.nickname}</span>} />
      </div>
      <div className="receipt-dash" />

      <ol data-testid="receipt-items" aria-label="영수증 품목" className="flex flex-col gap-3.5">
        {RECEIPT_ITEMS.map(([key, label], i) => {
          const a = answers.get(key);
          return (
            <li key={key} className="grid grid-cols-[2.2ch_1fr] gap-x-2">
              <span className="text-xs text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground">{label}</span>
                <span className="self-end text-right font-bold">{textOf(key)}</span>
                {a?.note && a.choices.length > 0 && (
                  <span data-testid="photo-note" className="self-end text-right text-xs text-[var(--point)]">
                    ✎ “{a.note}”
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <div className="receipt-dash" />
      <div className="flex items-center justify-between gap-3">
        <SmileStamp />
        <div className="flex flex-col items-end">
          <span className="dot-print text-sm">WORD OF THE YEAR</span>
          <span className="text-right text-xl font-bold text-[var(--point)]">{total}</span>
        </div>
      </div>
      {songText && (
        <div className="flex flex-col gap-0.5 rounded-sm bg-[var(--ice)] px-3 py-2">
          <span className="dot-print text-xs text-muted-foreground">♪ 2027.01.01 00:00</span>
          <span className="text-right font-bold">{songText}</span>
        </div>
      )}

      <div className="receipt-dash" />
      <footer className="flex flex-col items-center gap-2 text-center">
        <div className="barcode w-full max-w-56" aria-hidden="true" />
        <p className="text-[11px] tracking-widest">#{result.shareCode}#</p>
        <p className="dot-print text-base">SEE YOU, 2027</p>
      </footer>
    </article>
  );
}
