import type { ReactNode } from "react";

/** 모든 화면을 감싸는 편지지: 맨 위 항공우편 줄무늬 + 하늘색 줄 바탕 (docs/디자인.md 3항) */
export function LetterPaper({ children }: { children: ReactNode }) {
  return (
    <div className="letter-paper flex min-h-dvh flex-col">
      <div className="airmail-stripe shrink-0" aria-hidden="true" />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pt-6 pb-8">{children}</div>
    </div>
  );
}
