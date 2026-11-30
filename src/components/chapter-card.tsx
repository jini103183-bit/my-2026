import { Button } from "@/components/ui/button";
import { CHAPTERS, QUESTIONS, type Part } from "@/content/questions";

// 장 넘김 카드 (docs/디자인.md 4항, 기능명세서 F-06): CHAPTER 0N(도트) + 장 이름 + 질문 수 + 설명 + [펼치기]
export function ChapterCard({ part, onOpen }: { part: Part; onOpen: () => void }) {
  const c = CHAPTERS[part];
  const count = QUESTIONS.filter((q) => q.part === part).length;
  return (
    <section className="flex flex-1 flex-col items-center text-center" aria-labelledby="chapter-title">
      <div className="flex flex-1 flex-col items-center justify-center gap-4 pt-10">
        <p className="dot-print text-2xl text-[var(--point)]">{c.label}</p>
        <h1 id="chapter-title" className="text-3xl font-bold tracking-tight">
          {c.title}
        </h1>
        <p className="dot-print text-sm text-muted-foreground">{count} Questions</p>
        <div className="receipt-dash my-1 w-24" aria-hidden="true" />
        <p className="max-w-72 text-sm leading-[1.9] text-muted-foreground">{c.desc}</p>
      </div>
      <Button type="button" onClick={onOpen} className="h-13 w-full rounded-lg text-base font-bold">
        펼치기
      </Button>
    </section>
  );
}
