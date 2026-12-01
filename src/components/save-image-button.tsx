"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

// 이미지 저장 (2026-12-01): 영수증(article[data-receipt])을 PNG 한 장으로.
// - 폰에서 파일 공유가 되면 공유 시트(→ '이미지 저장')
// - 안 되면(카카오톡 같은 앱 안 브라우저, 컴퓨터) 이미지를 창에 띄워 '길게 눌러 저장' + 내려받기 링크
// '지원하지 않는 파일' 오류를 피하려고: 파일 이름은 영문, blob 주소 대신 data 주소, 사파리는 두 번 그려 빈 이미지를 막는다.
const FILE_NAME = "bye2026-receipt.png";
const MSG_FAILED = "이미지를 만들지 못했어요. 화면을 캡처해 주세요";

async function renderReceipt(node: HTMLElement): Promise<string> {
  const { toPng } = await import("html-to-image");
  const pad = 28;
  const opts = {
    pixelRatio: 2,
    backgroundColor: "#ffffff",
    width: node.offsetWidth + pad * 2,
    height: node.offsetHeight + pad * 2,
    style: { padding: `${pad}px`, margin: "0", boxSizing: "content-box" },
  };
  await toPng(node, opts); // 사파리는 첫 번째 그림에서 글꼴·이미지가 빠지는 일이 있어 한 번 미리 그린다
  return toPng(node, opts);
}

export function SaveImageButton() {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const [preview, setPreview] = useState<string | null>(null);

  async function save() {
    const node = document.querySelector<HTMLElement>("article[data-receipt]");
    if (!node) return;
    setState("busy");
    try {
      const dataUrl = await renderReceipt(node);
      if (!dataUrl.startsWith("data:image/png")) throw new Error("not png");
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], FILE_NAME, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          setState("idle");
          return;
        } catch (e) {
          if ((e as Error).name === "AbortError") return setState("idle");
          // 공유가 막히면 아래 미리보기로
        }
      }
      setPreview(dataUrl);
      setState("idle");
    } catch {
      setState("failed");
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant="outline"
        disabled={state === "busy"}
        onClick={save}
        className="h-13 w-full rounded-lg text-base font-bold"
      >
        {state === "busy" ? "만드는 중…" : "이미지 저장"}
      </Button>
      <p role="status" className="min-h-4 text-center text-xs text-muted-foreground">
        {state === "failed" ? MSG_FAILED : ""}
      </p>

      <Dialog open={preview !== null} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="max-h-[90dvh] gap-3 overflow-y-auto rounded-lg p-4 sm:max-w-sm">
          <DialogTitle className="text-base font-bold">이미지 저장</DialogTitle>
          <DialogDescription className="text-xs">폰에서는 이미지를 길게 눌러 저장해 주세요.</DialogDescription>
          {preview && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- 방금 만든 data 주소 이미지라 next/image를 쓸 수 없다 */}
              <img src={preview} alt="내 영수증 이미지" className="mx-auto max-h-[58dvh] w-auto max-w-full rounded-md border object-contain" />
              <a
                href={preview}
                download={FILE_NAME}
                className="key-light flex h-11 items-center justify-center rounded-lg text-sm font-bold"
              >
                이미지 내려받기
              </a>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
