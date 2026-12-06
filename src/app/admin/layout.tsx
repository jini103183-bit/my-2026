import type { Metadata } from "next";
import Link from "next/link";
import { Database } from "lucide-react";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import { ToastProvider } from "@/components/tds/toast";

// 관리 화면: 토스 디자인 규칙(docs/토스_디자인_규칙.md). 영수증 화면((site) 묶음)과 따로 꾸민다.

export const metadata: Metadata = {
  title: "결과 관리 — BYE 2026, HI 2027",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-dvh bg-tds-grey-100 font-tds text-tds-grey-800 antialiased [word-break:keep-all]">
      <ToastProvider>
        <header className="sticky top-0 z-20 border-b border-tds-grey-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-[960px] items-center px-5 md:px-6">
            <Link href="/admin" className="flex items-center gap-2 rounded-[8px] text-tds-t6 font-bold text-tds-grey-900 outline-none focus-visible:ring-3 focus-visible:ring-tds-focus-ring">
              <span className="flex size-7 items-center justify-center rounded-[8px] bg-tds-blue-500 text-white">
                <Database className="size-4" aria-hidden="true" />
              </span>
              BYE 2026 관리
            </Link>
          </div>
        </header>
        {children}
      </ToastProvider>
    </div>
  );
}
