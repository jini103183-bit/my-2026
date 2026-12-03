import type { ReactNode } from "react";

/** 모든 화면을 감싸는 영수증 종이: 회색 책상 위 흰 감열지, 위아래 톱니 (docs/디자인.md 3항) */
export function ReceiptPaper({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col px-3 py-4 sm:py-8">
      <div className="receipt mx-auto flex w-full max-w-md flex-1 flex-col">
        <div className="receipt-edge top shrink-0" aria-hidden="true" />
        <div className="receipt-body flex flex-1 flex-col px-7 pt-7 pb-10">{children}</div>
        <div className="receipt-edge shrink-0" aria-hidden="true" />
      </div>
      {footer}
    </div>
  );
}
