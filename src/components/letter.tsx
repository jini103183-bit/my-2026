import { Fragment, type ReactNode } from "react";
import type { Letter as LetterData } from "@/lib/letter";

// 코멘트 편지 (docs/디자인.md 3·4항, 기능명세서 F-09): 우표, "○○에게", 세 문단, 형광펜, 사진 메모, From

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

export function Letter({ letter }: { letter: LetterData }) {
  return (
    <article aria-label={`${letter.to}에게 온 편지`} className="relative flex flex-col gap-5 text-left">
      <div
        data-testid="stamp"
        aria-hidden="true"
        className="absolute top-0 right-0 flex h-14 w-12 rotate-6 items-center justify-center border-2 border-dashed border-[var(--sky)] bg-[var(--ice)] text-xl text-[var(--ink)]"
      >
        ❄
      </div>
      <p className="pt-3 pr-16 text-2xl font-extrabold tracking-tight">{letter.to}에게</p>
      {letter.paragraphs.map((p, i) => (
        <div key={i} data-testid="letter-paragraph" className="flex flex-col gap-3">
          <p className="text-[15px] leading-[26px]">
            {p.map((s, j) => (
              <Fragment key={s.questionKey}>
                {j > 0 && " "}
                {highlight(s.text, s.marks)}
              </Fragment>
            ))}
          </p>
          {p
            .filter((s) => s.note)
            .map((s, k) => (
              <figure
                key={s.questionKey}
                data-testid="photo-note"
                className={`w-40 bg-white p-2 pb-3 shadow-[0_2px_8px_rgba(31,42,68,0.14)] ${k % 2 === 0 ? "-rotate-2 self-end" : "rotate-2 self-start"}`}
              >
                <div aria-hidden="true" className="h-16 bg-[linear-gradient(160deg,var(--ice),var(--sky))]" />
                <figcaption className="mt-2 text-center text-xs leading-snug">{s.note}</figcaption>
              </figure>
            ))}
        </div>
      ))}
      <p className="self-end text-sm font-semibold text-muted-foreground">From. {letter.from}</p>
    </article>
  );
}
