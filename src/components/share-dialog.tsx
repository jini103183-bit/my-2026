"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { shareResult } from "@/lib/share";

// 링크 보내기 안내 창 (docs/기능명세서.md F-11). 문구는 기능명세서 그대로.
const MSG_COPIED = "링크를 복사했어요. 카톡에 붙여넣어 보내 주세요";
const MSG_MANUAL = "아래 주소를 길게 눌러 복사해 주세요";

export function ShareDialog({ shareCode, nickname }: { shareCode: string; nickname: string }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [manual, setManual] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function openDialog() {
    setUrl(`${window.location.origin}/r/${shareCode}`);
    setManual(false);
    setNotice(null);
    setOpen(true);
  }

  async function send() {
    setBusy(true);
    const outcome = await shareResult(url, nickname);
    setBusy(false);
    if (outcome === "manual") {
      setManual(true);
      return;
    }
    if (outcome === "copied") setNotice(MSG_COPIED);
    if (outcome !== "cancelled") setOpen(false);
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        onClick={openDialog}
        className="h-13 w-full rounded-lg text-base font-bold shadow-[3px_3px_0_var(--point)]"
      >
        함께 나누고 싶은 사람에게 보내기
      </Button>
      <p role="status" className="min-h-4 text-center text-xs text-muted-foreground">
        {notice ?? ""}
      </p>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false} className="gap-4 overflow-hidden rounded-lg p-0 sm:max-w-sm">
          <div aria-hidden="true" className="receipt-dash mx-6 mt-6" />
          <div className="flex flex-col gap-3 px-6 pb-6">
            <DialogTitle className="text-lg font-extrabold">링크 보내기</DialogTitle>
            <DialogDescription className="text-sm text-foreground">
              이 링크를 받은 사람은 내 답을 볼 수 있어요.
            </DialogDescription>
            {manual ? (
              <div className="flex flex-col gap-1.5">
                <p className="text-xs font-medium text-destructive" role="alert">
                  {MSG_MANUAL}
                </p>
                <input
                  aria-label="기록 주소"
                  readOnly
                  value={url}
                  onFocus={(e) => e.currentTarget.select()}
                  className="h-10 w-full rounded-md border bg-[var(--ice)] px-3 font-mono text-xs"
                />
              </div>
            ) : (
              <p className="rounded-md bg-[var(--ice)] px-3 py-2 font-mono text-xs break-all">{url}</p>
            )}
            <p className="text-xs text-muted-foreground">결과는 만든 날로부터 30일 뒤 자동으로 지워져요</p>
            <div className="mt-1 flex gap-2">
              <DialogClose render={<Button variant="outline" className="h-11 flex-1 rounded-lg bg-white font-bold" />}>
                취소
              </DialogClose>
              <Button type="button" onClick={send} disabled={busy} className="h-11 flex-1 rounded-lg font-bold">
                보내기
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
