// ② 질문 화면. 3단계에서는 시작 화면에서 넘어오는 것만 확인한다.
// 단어 고르기(4단계), 보기 질문(5단계), 이동·진행 표시(7단계)가 차례로 붙는다.
export default function QuestionPage() {
  return (
    <main className="flex flex-1 flex-col items-center gap-4 text-center">
      <p className="text-xs font-semibold tracking-wider text-muted-foreground tabular-nums">1 / 10</p>
      <h1 className="text-2xl font-extrabold tracking-tight">질문이 곧 이어져요</h1>
    </main>
  );
}
