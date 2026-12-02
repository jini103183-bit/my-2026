"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

// 이미지 저장 (2026-12-02): 화면의 영수증(article[data-receipt])을 PNG 한 장으로 만들어 기기별로 갤러리까지 가장 짧은 길로.
// 브라우저는 사진 앱에 직접 쓸 수 없어서:
// - 안드로이드·컴퓨터: 바로 내려받기 (안드로이드 갤러리의 'Download' 앨범에 바로 보인다)
// - 아이폰: 공유 시트 → '이미지 저장' (사진 앱에 넣는 유일한 길. 내려받기는 '파일' 앱으로 간다)
// - 카카오톡 같은 앱 안 브라우저: 내려받기·공유가 막히는 일이 많아 이미지를 창에 띄워 '길게 눌러 저장' (+ 카톡은 바깥 브라우저로 열기)
// '지원하지 않는 파일' 오류를 피하려고: 파일 이름은 영문, 미리보기는 data 주소, 사파리는 두 번 그려 빈 이미지를 막는다.
const FILE_NAME = "bye2026-receipt.png";
const MSG_FAILED = "이미지를 만들지 못했어요. 화면을 캡처해 주세요";
const MSG_SAVED = "갤러리에 저장했어요";

type SaveMode = "android" | "ios" | "inapp" | "desktop";

function detectSaveMode(): SaveMode {
  const ua = navigator.userAgent;
  if (/KAKAOTALK|Instagram|FBAN|FBAV|NAVER\(inapp|; wv\)|Line\//i.test(ua)) return "inapp";
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/.test(ua)) return "android";
  return "desktop";
}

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

// 안드로이드 크롬은 data 주소보다 blob 주소 내려받기가 안정적이다
function downloadBlob(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = FILE_NAME;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function SaveImageButton() {
  const [state, setState] = useState<"idle" | "busy" | "saved" | "failed">("idle");
  const [preview, setPreview] = useState<{ src: string; mode: SaveMode } | null>(null);

  async function save() {
    const node = document.querySelector<HTMLElement>("article[data-receipt]");
    if (!node) return;
    setState("busy");
    const mode = detectSaveMode();
    try {
      const dataUrl = await renderReceipt(node);
      if (!dataUrl.startsWith("data:image/png")) throw new Error("not png");
      if (mode === "inapp") {
        setPreview({ src: dataUrl, mode });
        return setState("idle");
      }
      const blob = await (await fetch(dataUrl)).blob();
      if (mode === "ios") {
        const file = new File([blob], FILE_NAME, { type: "image/png" });
        if (navigator.canShare?.({ files: [file] })) {
          try {
            await navigator.share({ files: [file] });
            return setState("idle");
          } catch (e) {
            if ((e as Error).name === "AbortError") return setState("idle");
            // 공유가 막히면 아래 미리보기로
          }
        }
        setPreview({ src: dataUrl, mode });
        return setState("idle");
      }
      try {
        downloadBlob(blob);
      } catch {
        setPreview({ src: dataUrl, mode });
        return setState("idle");
      }
      setState("saved");
      setTimeout(() => setState((s) => (s === "saved" ? "idle" : s)), 2500);
    } catch {
      setState("failed");
    }
  }

  const isKakao = typeof navigator !== "undefined" && /KAKAOTALK/i.test(navigator.userAgent);
  const hint =
    preview?.mode === "ios" || preview?.mode === "inapp"
      ? "이미지를 길게 눌러 '사진에 저장'을 눌러 주세요."
      : "폰에서는 이미지를 길게 눌러 저장해 주세요.";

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
        {state === "failed" ? MSG_FAILED : state === "saved" ? MSG_SAVED : ""}
      </p>

      <Dialog open={preview !== null} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="max-h-[90dvh] gap-3 overflow-y-auto rounded-lg p-4 sm:max-w-sm">
          <DialogTitle className="text-base font-bold">이미지 저장</DialogTitle>
          <DialogDescription className="text-xs">{hint}</DialogDescription>
          {preview && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- 방금 만든 data 주소 이미지라 next/image를 쓸 수 없다 */}
              <img src={preview.src} alt="내 영수증 이미지" className="mx-auto max-h-[58dvh] w-auto max-w-full rounded-md border object-contain" />
              <a
                href={preview.src}
                download={FILE_NAME}
                className="key-light flex h-11 items-center justify-center rounded-lg text-sm font-bold"
              >
                이미지 내려받기
              </a>
              {isKakao && (
                <a
                  href={`kakaotalk://web/openExternal?url=${encodeURIComponent(location.href)}`}
                  className="flex h-11 items-center justify-center rounded-lg border text-sm font-bold"
                >
                  다른 브라우저로 열기
                </a>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
