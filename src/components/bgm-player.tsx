"use client";

import { Volume2, VolumeX } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { QUESTION_TRACKS, RESULT_TRACKS } from "@/content/bgm";
import { isBgmOn, setBgmMode, stopBgm, subscribeBgm, toggleBgm } from "@/lib/bgm";

/** 오른쪽 위 음악 켜기/끄기 버튼. 주소를 보고 결과 화면이면 결과 곡으로 넘긴다 */
export function BgmPlayer() {
  const pathname = usePathname();
  const on = useSyncExternalStore(subscribeBgm, isBgmOn, () => false);

  useEffect(() => setBgmMode(pathname.startsWith("/r/") ? "result" : "questions"), [pathname]);
  // 관리 화면처럼 이 묶음 밖으로 나가면 멈춘다
  useEffect(() => stopBgm, []);

  const Icon = on ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      aria-label={on ? "음악 끄기" : "음악 켜기"}
      onClick={toggleBgm}
      className="fixed top-2 right-2 z-40 flex size-10 items-center justify-center rounded-full border border-[var(--input)] bg-white/90 text-[var(--ink)] shadow-sm"
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  );
}

/** CC BY 3.0 출처 표시 (지우면 안 된다) */
export function BgmCredits() {
  return (
    <details className="mx-auto mt-3 w-full max-w-md text-center text-[11px] text-muted-foreground">
      <summary className="cursor-pointer">♪ Music: Kevin MacLeod (incompetech.com), CC BY 3.0</summary>
      <ul className="mt-2">
        {[...QUESTION_TRACKS, ...RESULT_TRACKS].map((t) => (
          <li key={t.isrc}>
            <a href={`https://incompetech.com/music/royalty-free/index.html?isrc=${t.isrc}`} target="_blank" rel="noreferrer">
              {t.title}
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-2">
        Licensed under{" "}
        <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer" className="underline">
          Creative Commons: By Attribution 3.0
        </a>
        . 용량을 줄이고 곡 사이를 겹쳐 이었어요.
      </p>
    </details>
  );
}
