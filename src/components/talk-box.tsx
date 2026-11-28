// 대화 질문 (docs/기능명세서.md F-10). 내가 볼 때와 남이 볼 때 제목만 다르다.
export function TalkBox({ title, questions }: { title: string; questions: string[] }) {
  return (
    <section aria-labelledby="talk-title" className="flex flex-col gap-2 rounded-2xl bg-[var(--ice)] p-5 text-left">
      <h2 id="talk-title" className="text-sm font-bold">
        {title}
      </h2>
      <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm">
        {questions.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
    </section>
  );
}
