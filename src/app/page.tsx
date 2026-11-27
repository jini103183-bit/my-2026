import { StartForm } from "@/components/start-form";

// ① 시작 화면 (docs/디자인.md 4항, 기능명세서 F-01)
const STATS = [
  { value: "10", label: "질문" },
  { value: "10분", label: "정도" },
  { value: "2명", label: "비교" },
] as const;

export default function StartPage() {
  return (
    <main className="relative flex flex-1 flex-col items-center text-center">
      <div
        aria-hidden="true"
        className="absolute top-0 right-0 flex h-14 w-12 rotate-6 items-center justify-center border-2 border-dashed border-[var(--sky)] bg-[var(--ice)] text-xl text-[var(--ink)]"
      >
        ❄
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-5 pt-16">
        <p className="text-xs font-semibold tracking-wider text-muted-foreground">연말 질문 · 약 10분</p>
        <h1 className="text-[1.75rem] leading-tight font-extrabold tracking-tight text-balance sm:text-4xl">
          올해의 나에게
          <br />
          편지를 써요
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          질문 10개에 고르기만 하면 돼요.
          <br />
          다 쓰면 가까운 사람에게 부쳐 보세요.
        </p>

        <dl data-testid="stats" className="mt-2 flex gap-2">
          {STATS.map((s) => (
            <div key={s.label} className="flex min-w-16 flex-col-reverse rounded-2xl border bg-white/85 px-3 py-2">
              <dt className="text-[11px] text-muted-foreground">{s.label}</dt>
              <dd className="text-lg font-extrabold tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <StartForm />
    </main>
  );
}
