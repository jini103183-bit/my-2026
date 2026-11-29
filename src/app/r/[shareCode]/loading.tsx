// 결과를 불러오는 동안 보여주는 자리 (주소의 결과 번호를 읽고 결과를 가져오는 동안)
export default function Loading() {
  return (
    <main className="flex flex-1 items-center justify-center">
      <p className="text-sm text-muted-foreground" role="status">
        영수증을 불러오고 있어요…
      </p>
    </main>
  );
}
