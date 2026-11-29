import { Button } from "@/components/ui/button";
import { CHAPTERS, type Part } from "@/content/questions";

// 장 넘김 카드 (docs/디자인.md 4항, 기능명세서 F-06): 장 번호 도장 + 작은 글씨 + 큰 제목 + 설명 + [펼치기]
const CHAPTER_NO: Record<Part, string> = { year: "CH.01", next: "CH.02", me: "CH.03" };
const CHAPTER_EN: Record<Part, string> = { year: "THIS YEAR", next: "NEXT YEAR", me: "WHO I AM" };
export function ChapterCard({ part, onOpen }: { part: Part; onOpen: () => void }) {
  const c = CHAPTERS[part];
  return (
    <section className="relative flex flex-1 flex-col items-center text-center" aria-labelledby="chapter-title">
      <div
        aria-hidden="true"
        className="dot-print absolute top-0 right-0 -rotate-6 rounded-sm border-2 border-[var(--point)] px-2 py-0.5 text-sm text-[var(--point)]"
      >
        {CHAPTER_NO[part]}
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-5 pt-16">
        <p className="dot-print text-2xl text-[var(--point)]" aria-hidden="true">
          {CHAPTER_EN[part]}
        </p>
        <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground">{c.label}</p>
        <h1 id="chapter-title" className="text-3xl font-bold tracking-tight">
          {c.title}
        </h1>
        <p className="text-sm text-muted-foreground">{c.desc}</p>
      </div>
      <Button
        type="button"
        onClick={onOpen}
        className="h-13 w-full rounded-lg text-base font-bold shadow-[3px_3px_0_var(--point)]"
      >
        펼치기
      </Button>
    </section>
  );
}
