import type { Metadata, Viewport } from "next";
import { Doto, Nanum_Gothic_Coding } from "next/font/google";
import { ReceiptPaper } from "@/components/receipt-paper";
import "./globals.css";

// 코딩용 고정폭 글꼴 (한글 포함). 영수증 프린터 글씨처럼 보이게 한다 (docs/디자인.md 2항)
const coding = Nanum_Gothic_Coding({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

// 영어 제목용 도트 프린터 글꼴 (영수증 프린터로 찍힌 점 글씨)
const dot = Doto({
  weight: ["900"],
  subsets: ["latin"],
  variable: "--font-dot",
  display: "swap",
});

export const metadata: Metadata = {
  title: "나의 2026",
  description: "올해의 나를 남기고 내년을 그려 보는 연말 질문. 가까운 사람과 답을 나눠 보세요.",
};

export const viewport: Viewport = {
  themeColor: "#cfe7f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${coding.variable} ${dot.variable} min-h-full antialiased`}>
      <body className="min-h-full">
        <ReceiptPaper>{children}</ReceiptPaper>
      </body>
    </html>
  );
}
