import { Suspense } from "react";
import { BgmCredits, BgmPlayer } from "@/components/bgm-player";
import { ReceiptPaper } from "@/components/receipt-paper";

/** 질문·결과 화면: 영수증 종이로 감싼다 (docs/디자인.md 3항). 관리 화면(/admin)은 이 묶음 밖에 있다. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {/* 주소가 요청 때 정해지는 결과 화면 때문에 Suspense가 필요하다 (usePathname) */}
      <Suspense fallback={null}>
        <BgmPlayer />
      </Suspense>
      <ReceiptPaper
        footer={
          <>
            <BgmCredits />
            <p className="dot-print mt-2 text-center text-[11px] tracking-wider text-muted-foreground">© 2026 @jin_i</p>
          </>
        }
      >
        {children}
      </ReceiptPaper>
    </>
  );
}
