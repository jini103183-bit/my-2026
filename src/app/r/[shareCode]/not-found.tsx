import Link from "next/link";

// 없거나 지워진 결과 링크 (기능명세서 F-08, T-40)
export default function ResultNotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <p className="text-4xl" aria-hidden="true">
        ✉
      </p>
      <p className="text-base font-semibold text-balance">이 링크를 찾을 수 없어요. 받은 링크를 다시 확인해 주세요.</p>
      <Link
        href="/"
        className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-8 text-base font-bold text-primary-foreground"
      >
        처음 화면으로
      </Link>
    </main>
  );
}
