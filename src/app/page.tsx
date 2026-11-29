import { StartForm } from "@/components/start-form";

// ① 시작 화면 (docs/디자인.md 4항, 기능명세서 F-01): 영수증 머리 + 큰 제목 + 품목처럼 적은 안내
const STATS = [
  { value: "25", label: "질문" },
  { value: "18분", label: "정도" },
  { value: "2명", label: "비교" },
] as const;

export default function StartPage() {
  return (
    <main className="flex flex-1 flex-col items-center text-center">
      <header className="flex w-full flex-col items-center gap-1">
        <p className="text-[11px] tracking-[0.3em] text-muted-foreground">RECEIPT</p>
        <p className="text-sm font-bold">*** 나의 2026 상점 ***</p>
        <div className="receipt-dash mt-3 w-full" />
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-5 pt-10">
        <p className="rounded-sm bg-[var(--point)] px-2 py-0.5 text-xs font-bold text-white">연말 정산 · 약 18분</p>
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-tight text-balance sm:text-4xl">
          올해의 나를
          <br />
          정산해요
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          질문 25개에 고르기만 하면 돼요.
          <br />
          다 끝나면 가까운 사람과 영수증을 나눠 보세요.
        </p>

        <dl data-testid="stats" className="mt-2 flex gap-2">
          {STATS.map((s) => (
            <div key={s.label} className="flex min-w-16 flex-col-reverse rounded-md border border-dashed border-foreground/40 px-3 py-2">
              <dt className="text-[11px] text-muted-foreground">{s.label}</dt>
              <dd className="text-lg font-bold tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <StartForm />
    </main>
  );
}
