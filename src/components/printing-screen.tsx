// 결과가 나오기 전 화면: 눈 내리는 하늘 아래에서 프린터가 영수증을 뽑는다.
// 서버와 브라우저가 같은 그림을 그리도록 눈송이 자리는 난수 대신 순번으로 정한다.
const FLAKES = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 37 + 5) % 97}%`,
  fontSize: 12 + ((i * 5) % 11),
  animationDuration: `${5 + ((i * 3) % 5)}s`,
  animationDelay: `${-((i * 7) % 10)}s`,
}));

/** 종이가 다 나오는 시간. globals.css의 printing-paper와 같게 둔다 */
export const PRINT_MS = 2500;

/** done: 종이가 이미 다 나온 모습 (저장이 끝나고 결과를 불러오는 잠깐 동안 이어서 보여준다) */
export function PrintingScreen({ message, done = false }: { message: string; done?: boolean }) {
  return (
    <div
      data-testid="printing"
      className="printing fixed inset-0 z-30 flex flex-col items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#cfe7f2_0%,#e3f0f6_100%)]"
    >
      <div aria-hidden="true">
        {FLAKES.map((style, i) => (
          <span key={i} className="printing-flake" style={style}>
            {i % 3 ? "•" : "❄\uFE0E"}
          </span>
        ))}
      </div>
      <div aria-hidden="true" className="relative flex w-64 flex-col items-center">
        <div className="z-10 h-12 w-full rounded-xl border-[1.5px] border-[#5990a9] bg-[#74abc3] px-4 pt-7">
          <div className="h-1.5 rounded-full bg-[var(--ink)]" />
        </div>
        <div className="-mt-3 h-72 w-52 overflow-hidden">
          <div className={done ? undefined : "printing-paper"}>
            <div className="flex flex-col items-center gap-3 bg-white px-5 pt-8 pb-5 text-xs">
              <p className="dot-print text-lg">BYE 2026</p>
              <div className="receipt-dash w-full" />
              <p className="flex w-full justify-between"><span>올해의 나</span><span>x 1</span></p>
              <p className="flex w-full justify-between"><span>지나온 날</span><span>x 365</span></p>
              <div className="receipt-dash w-full" />
              <p className="dot-print text-sm text-[var(--point)]">HI 2027</p>
              <div className="barcode w-full" />
            </div>
            <div className="receipt-edge" />
          </div>
        </div>
      </div>
      <p role="status" className="relative mt-4 text-sm font-bold">
        {message}
      </p>
    </div>
  );
}
