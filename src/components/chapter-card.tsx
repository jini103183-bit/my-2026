import { Button } from "@/components/ui/button";
import { CHAPTERS, type Part } from "@/content/questions";

// 장 넘김 카드 (docs/디자인.md 4항, 기능명세서 F-06): 우표 + 작은 글씨 + 큰 제목 + 설명 + [펼치기]
export function ChapterCard({ part, onOpen }: { part: Part; onOpen: () => void }) {
  const c = CHAPTERS[part];
  return (
    <section className="relative flex flex-1 flex-col items-center text-center" aria-labelledby="chapter-title">
      <div
        aria-hidden="true"
        className="absolute top-0 right-0 flex h-14 w-12 -rotate-3 items-center justify-center border-2 border-dashed border-[var(--sky)] bg-[var(--ice)] text-xl text-[var(--ink)]"
      >
        {part === "year" ? "❄" : "✦"}
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 pt-16">
        <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground">{c.label}</p>
        <h1 id="chapter-title" className="text-4xl font-extrabold tracking-tight">
          {c.title}
        </h1>
        <p className="text-sm text-muted-foreground">{c.desc}</p>
      </div>
      <Button
        type="button"
        onClick={onOpen}
        className="h-13 w-full rounded-full text-base font-bold shadow-[0_6px_14px_rgba(31,42,68,0.18)]"
      >
        펼치기
      </Button>
    </section>
  );
}
