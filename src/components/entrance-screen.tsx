"use client";

import { useEffect, useState } from "react";
import { DotText } from "@/components/dot-text";
import { InlineScript } from "@/components/inline-script";

// 첫 화면에 들어올 때 한 번: 눈 내리는 밤하늘에 BYE 2026 전광판이 켜지고, 누르면 들어간다.
// 음악은 저절로 켜지 않는다(무음 모드면 어차피 안 들린다). 오른쪽 위 음악 버튼과 ♪ ON! 말풍선으로 직접 켜고 들어온다.
// 같은 창(탭)에서 한 번 들어오면 다시 보이지 않는다. 새로고침 때 번쩍이지 않게 그리기 전에 표시를 붙인다.
export const ENTERED_KEY = "my2026.entered";
const MARK = `try{if(sessionStorage.getItem("${ENTERED_KEY}"))document.documentElement.dataset.entered="1"}catch(e){}`;

const FLAKES = Array.from({ length: 14 }, (_, i) => ({
  left: `${((i * 61.8 + 30) % 100).toFixed(1)}%`,
  fontSize: 10 + ((i * 5) % 9),
  animationDuration: `${6 + ((i * 3) % 6)}s`,
  animationDelay: `${-((i * 7) % 11)}s`,
}));

// 별 자리: 줄지어 보이지 않도록 황금각으로 흩뿌린다 (서버와 브라우저가 같은 값)
const STARS = Array.from({ length: 18 }, (_, i) => ({
  left: `${((i * 61.8 + 11) % 100).toFixed(1)}%`,
  top: `${((i * i * 13.7 + i * 29 + 7) % 100).toFixed(1)}%`,
}));

export function EntranceScreen() {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장소는 화면이 뜬 뒤에만 읽을 수 있다
      if (sessionStorage.getItem(ENTERED_KEY)) setGone(true);
    } catch {
      // 저장소가 막혀 있으면 매번 보여준다
    }
  }, []);

  function enter() {
    try {
      sessionStorage.setItem(ENTERED_KEY, "1");
    } catch {
      // 무시
    }
    setLeaving(true);
    setTimeout(() => {
      document.documentElement.dataset.entered = "1";
      setGone(true);
    }, 600);
  }

  if (gone) return null;
  return (
    <>
      <InlineScript html={MARK} />
      <button
        type="button"
        aria-label="입장하기"
        onClick={enter}
        className={`entrance fixed inset-0 z-50 cursor-pointer bg-[#141d33] transition-opacity duration-500 ${leaving ? "pointer-events-none opacity-0" : ""}`}
      >
        {STARS.map((s, i) => (
          <span key={i} className="absolute size-0.5 rounded-full bg-[var(--sky)] opacity-35" style={s} />
        ))}
        {FLAKES.map((style, i) => (
          <span key={`f${i}`} className="printing-flake opacity-70" style={style}>
            {i % 3 ? "•" : "❄︎"}
          </span>
        ))}
        <span className="absolute top-1/2 left-1/2 flex w-[min(46vw,180px)] -translate-x-1/2 -translate-y-[60%] flex-col items-center gap-3.5">
          <DotText text="BYE 2026" className="entrance-flick w-full text-[#f4f8fb]" />
          <DotText text="HI 2027" className="entrance-flick w-[62%] text-[var(--sky)] [animation-delay:250ms]" />
        </span>
        {/* 로고 아래 끝과 화면 아래 끝의 한가운데 */}
        <DotText text="START" className="entrance-start absolute top-[76%] left-1/2 w-[50px] -translate-x-1/2 -translate-y-1/2 text-[var(--sky)]" />
      </button>
    </>
  );
}
