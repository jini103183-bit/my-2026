"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

// 이미지로 저장하기 (2026-12-01): 영수증(article[data-receipt])을 PNG 한 장으로.
// 폰에서 파일 공유가 되면 공유 시트(→ '이미지 저장'), 아니면 바로 내려받는다.
const MSG_SAVED = "이미지로 저장했어요";
const MSG_FAILED = "이미지를 만들지 못했어요. 화면을 캡처해 주세요";

export function SaveImageButton({ nickname }: { nickname: string }) {
  const [state, setState] = useState<"idle" | "busy" | "saved" | "failed">("idle");

  async function save() {
    const node = document.querySelector<HTMLElement>("article[data-receipt]");
    if (!node) return;
    setState("busy");
    try {
      const { toBlob } = await import("html-to-image");
      const pad = 28;
      const blob = await toBlob(node, {
        pixelRatio: 2,
        backgroundColor: "#ffffff",
        width: node.offsetWidth + pad * 2,
        height: node.offsetHeight + pad * 2,
        style: { padding: `${pad}px`, margin: "0", boxSizing: "content-box" },
      });
      if (!blob) throw new Error("no image");
      const file = new File([blob], `한해한장-${nickname}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          setState("saved");
          return;
        } catch (e) {
          if ((e as Error).name === "AbortError") return setState("idle");
        }
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setState("saved");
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
        {state === "busy" ? "만드는 중…" : "이미지로 저장하기"}
      </Button>
      <p role="status" className="min-h-4 text-center text-xs text-muted-foreground">
        {state === "saved" ? MSG_SAVED : state === "failed" ? MSG_FAILED : ""}
      </p>
    </div>
  );
}
