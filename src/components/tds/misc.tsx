import type { ComponentProps } from "react";
import { cn } from "cn";

// shadcn/ui table·badge·skeleton 모양을 따르고 값만 토스 규칙으로 (docs/토스_디자인_규칙.md)

export function Table({ className, ...props }: ComponentProps<"table">) {
  return <table data-slot="table" className={cn("w-full border-collapse font-tds text-tds-t6", className)} {...props} />;
}

/** 머리글은 스크롤해도 남는다 (데이터 테이블 패턴) */
export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("sticky top-0 z-10 bg-tds-grey-50", className)} {...props} />;
}

export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn("[&_tr:last-child]:border-0", className)} {...props} />;
}

export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn("border-b border-tds-grey-100 transition-colors hover:bg-tds-grey-50", className)}
      {...props}
    />
  );
}

export function TableHead({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn("h-11 px-4 text-left align-middle text-tds-t7 font-semibold text-tds-grey-600", className)}
      {...props}
    />
  );
}

export function TableCell({ className, ...props }: ComponentProps<"td">) {
  return <td data-slot="table-cell" className={cn("h-14 px-4 align-middle text-tds-grey-800", className)} {...props} />;
}

/** 배지: small 24 높이, 12/700, 둥글기 11, 여백 3×7 */
export function TdsBadge({
  tone = "blue",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: "blue" | "red" | "grey" | "green" }) {
  const tones = {
    blue: "bg-tds-blue-50 text-tds-blue-600",
    red: "bg-tds-red-weak text-tds-red-600",
    grey: "bg-tds-grey-100 text-tds-grey-600",
    green: "bg-[#f0faf6] text-[#029359]",
  };
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex h-6 items-center rounded-[11px] px-[7px] font-tds text-[12px] leading-none font-bold whitespace-nowrap",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}

/** 스켈레톤 블록: 화면 읽기 프로그램에는 감춘다 */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      className={cn("rounded-[8px] bg-tds-grey-100", className)}
      style={{ animation: "tds-shimmer 1.4s ease-in-out infinite" }}
      {...props}
    />
  );
}

/** 흰 카드: 회색 바탕 위에서 그림자 없이 구분 (둥글기 20) */
export function Card({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("rounded-[20px] bg-white", className)} {...props} />;
}
