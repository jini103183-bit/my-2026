import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { LetterPaper } from "@/components/letter-paper";
import "./globals.css";

const pretendard = localFont({
  src: "./fonts/PretendardVariable.woff2",
  variable: "--font-sans",
  weight: "45 920",
  display: "swap",
});

export const metadata: Metadata = {
  title: "나의 2026",
  description: "올해를 돌아보고 내년을 그려 보는 연말 질문. 가까운 사람과 답을 나눠 보세요.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${pretendard.variable} h-full antialiased`}>
      <body className="min-h-full">
        <LetterPaper>{children}</LetterPaper>
      </body>
    </html>
  );
}
