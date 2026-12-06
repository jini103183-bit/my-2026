"use client";

import { useRef, type ReactNode } from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { TdsButton } from "@/components/tds/button";

// 토스 디자인 규칙의 확인창 (docs/토스_디자인_규칙.md 6항) + 확인 다이얼로그 패턴
// 너비 320, 둥글기 24, 안쪽 여백 32 20 20 20. 제목 20/700, 설명 15/500. 버튼 48 높이 두 개, 간격 8.
// 처음 포커스는 취소(Enter 습관으로 지워지지 않게), Esc·바깥 누르면 취소, 확인 문구는 실제 동작.

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "primary" | "danger";
  loading?: boolean;
  onConfirm: () => void;
};

export function TdsConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = "취소",
  tone = "primary",
  loading,
  onConfirm,
}: Props) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  return (
    <AlertDialog.Root open={open} onOpenChange={(o) => !loading && onOpenChange(o)}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <AlertDialog.Popup
          initialFocus={cancelRef}
          className="fixed top-1/2 left-1/2 z-50 w-[min(320px,calc(100vw-40px))] -translate-x-1/2 -translate-y-1/2 rounded-[24px] bg-white px-5 pt-8 pb-5 font-tds outline-none transition-[opacity,transform] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0"
        >
          <AlertDialog.Title className="px-1 text-tds-t4 font-bold text-tds-grey-800">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 px-1 text-tds-t6 font-medium text-tds-grey-600">
            {description}
          </AlertDialog.Description>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <AlertDialog.Close
              ref={cancelRef}
              disabled={loading}
              render={<TdsButton variant="dark-weak" size="large" block />}
            >
              {cancelLabel}
            </AlertDialog.Close>
            <TdsButton variant={tone} size="large" block loading={loading} onClick={onConfirm}>
              {confirmLabel}
            </TdsButton>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
