import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// ① 시작 화면 (docs/디자인.md 4항). 1단계: 화면만 보여주고 버튼은 아직 이동하지 않는다.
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

      <form className="mt-10 flex w-full flex-col gap-3 text-left" action="#">
        <label htmlFor="nickname" className="text-sm font-semibold">
          부를 이름
        </label>
        <Input
          id="nickname"
          name="nickname"
          placeholder="예: 하늘"
          autoComplete="off"
          className="h-12 rounded-2xl bg-white px-4 text-base"
        />
        <p className="text-xs text-muted-foreground">편지 제목에 쓰여요. 10자까지.</p>
        <Button
          type="button"
          className="mt-2 h-13 w-full rounded-full text-base font-bold shadow-[0_6px_14px_rgba(31,42,68,0.18)]"
        >
          편지 쓰기 시작
        </Button>
      </form>
    </main>
  );
}
