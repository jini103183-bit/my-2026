"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deleteResult } from "@/lib/api-client";
import { clearMine, loadMine } from "@/lib/storage";

// 내 영수증 지우기 (docs/기능명세서.md F-14). 문구는 기능명세서 그대로.
const MSG_FAILED = "지우지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.";

export function DeleteDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function remove() {
    const mine = loadMine();
    if (!mine || busy) return;
    setBusy(true);
    setFailed(false);
    const res = await deleteResult(mine);
    if (res.ok || res.error === "NOT_FOUND") {
      // 지웠거나 이미 지워졌으면 이 폰의 기억도 지우고 시작 화면으로
      clearMine();
      router.push(res.ok ? "/?deleted=1" : "/?deleted=already");
      return;
    }
    setBusy(false);
    setFailed(true);
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        onClick={() => {
          setFailed(false);
          setOpen(true);
        }}
        className="mx-auto h-10 rounded-lg px-5 text-sm font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
      >
        내 영수증 지우기
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="gap-4 overflow-hidden rounded-lg p-0">
          <div aria-hidden="true" className="receipt-dash mx-6 mt-6" />
          <div className="flex flex-col gap-3 px-6 pb-6">
            <AlertDialogTitle className="text-lg font-extrabold">내 영수증을 지울까요?</AlertDialogTitle>
            <AlertDialogDescription className="text-sm break-keep text-foreground">
              지우면 링크와 비교가 모두 사라지고 되살릴 수 없어요.
            </AlertDialogDescription>
            {failed && (
              <p role="alert" className="text-xs font-medium text-destructive">
                {MSG_FAILED}
              </p>
            )}
            <div className="mt-1 flex gap-2">
              <AlertDialogCancel className="h-11 flex-1 rounded-lg bg-white font-bold">취소</AlertDialogCancel>
              <AlertDialogAction
                type="button"
                disabled={busy}
                onClick={remove}
                className="h-11 flex-1 rounded-lg bg-[var(--danger)] font-bold text-white hover:bg-[var(--danger)]/90"
              >
                {failed ? "다시 시도" : "지우기"}
              </AlertDialogAction>
            </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
