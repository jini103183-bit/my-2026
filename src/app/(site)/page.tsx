import { EntranceScreen } from "@/components/entrance-screen";
import { StartForm } from "@/components/start-form";

// ① 시작 화면 (docs/디자인.md 4항, 기능명세서 F-01). 걸리는 시간: 단어 8문항(답 24개·평균 3.8자)과 보기 17문항(답 11개·평균 9.4자)을 읽고 고르는 데 약 9분이지만, 실제로는 돌아보며 고르느라 훨씬 오래 걸린다는 피드백(2026-12-01) → "약 30분": 영수증 머리 + 큰 제목 + 품목처럼 적은 안내
const STATS = [
  { value: "25", label: "질문" },
  { value: "30분", label: "정도" },
] as const;

export default function StartPage() {
  return (
    <main className="flex flex-1 flex-col items-center text-center">
      <EntranceScreen />
      <header className="flex w-full flex-col items-center gap-1.5">
        <p className="dot-print text-xs tracking-[0.3em] text-muted-foreground">2026.12</p>
        <p className="dot-print text-xl">❄ BYE 2026 ❄</p>
        <p className="dot-print text-sm text-[var(--point)]">HI 2027</p>
        <div className="mt-3 w-full border-t-[3px] border-double border-foreground/50" />
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-6 pt-12">
        <p className="rounded-sm bg-[var(--point)] px-2.5 py-0.5 text-xs font-bold text-white">연말 질문 · 약 30분</p>
        <h1 className="flex flex-col items-center gap-3">
          <span className="dot-print text-[1.9rem] leading-[1.15] sm:text-[2.25rem]">
            LEAVE
            <br />
            YOUR 2026
          </span>
          <span className="text-base font-bold">올해의 나를 남겨요</span>
        </h1>
        <p className="text-sm leading-[1.9] text-muted-foreground">
          질문 25개에 고르기만 하면 돼요.
          <br />
          다 남기면 가까운 사람과 나눠 보세요.
        </p>

        <dl data-testid="stats" className="mt-3 flex gap-2.5">
          {STATS.map((s) => (
            <div key={s.label} className="flex min-w-16 flex-col-reverse rounded-md border border-dashed border-foreground/40 px-3.5 py-2.5">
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
