import { QUESTION_TRACKS, RESULT_TRACKS, type Track } from "@/content/bgm";
import { loadBgmOff, saveBgmOff } from "@/lib/storage";

// 배경 음악 재생기. 화면을 옮겨도 끊기지 않게 모듈에 하나만 둔다.
// 아이폰은 audio.volume을 바꿀 수 없어서 Web Audio(GainNode)로 소리를 줄이고 키운다.
const VOLUME = 0.35;
const FADE = 3; // 초. 앞 곡과 다음 곡이 겹치는 시간
// 아이폰은 누르는 순간에 재생한 적 있는 플레이어만 나중에 스스로 재생할 수 있다. 두 번째 플레이어를 이 무음으로 미리 깨운다.
const SILENCE = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==";

type Deck = { el: HTMLAudioElement; gain: GainNode };
export type BgmMode = "questions" | "result";

let ctx: AudioContext | null = null;
let decks: Deck[] = [];
let active = 0;
let on = false;
let mode: BgmMode = "questions";
let loaded: Track | null = null;
let fadeTimer: ReturnType<typeof setTimeout> | undefined;
let failures = 0;
/** 화면별로 지금 몇 번째 곡인지. 결과를 보고 돌아오면 듣던 순서에서 이어진다 */
const position: Record<BgmMode, number> = { questions: 0, result: 0 };

const listeners = new Set<() => void>();
export const subscribeBgm = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
export const isBgmOn = () => on;
/** 첫 화면 말풍선: 꺼져 있고, 일부러 끈 적도 없을 때만 권한다 */
export const shouldInviteBgm = () => !on && !loadBgmOff();

function setOn(v: boolean) {
  on = v;
  listeners.forEach((fn) => fn());
}

const tracks = () => (mode === "result" ? RESULT_TRACKS : QUESTION_TRACKS);

function ramp(gain: GainNode, to: number, seconds: number) {
  const now = ctx!.currentTime;
  const from = gain.gain.value;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(from, now);
  gain.gain.linearRampToValueAtTime(to, now + seconds);
}

function build() {
  const context = new AudioContext();
  ctx = context;
  decks = [0, 1].map((i) => {
    const el = new Audio();
    const gain = context.createGain();
    gain.gain.value = 0;
    context.createMediaElementSource(el).connect(gain).connect(context.destination);
    const advance = () => {
      if (on && i === active && loaded && el.src.endsWith(loaded.src)) next();
    };
    el.addEventListener("timeupdate", () => {
      if (el.duration - el.currentTime <= FADE) advance();
    });
    el.addEventListener("ended", advance);
    return { el, gain };
  });
  document.addEventListener("visibilitychange", () => {
    if (!on) return;
    if (document.hidden) pause();
    else resume();
  });
}

/** 지금 순서의 곡을 쉬고 있는 플레이어에 걸고, 앞 곡과 겹치며 넘어간다 */
function crossfade() {
  const old = decks[active];
  active = 1 - active;
  const deck = decks[active];
  const track = tracks()[position[mode]];
  loaded = track;
  clearTimeout(fadeTimer);
  deck.el.src = track.src;
  ramp(deck.gain, 0, 0.01);
  deck.el.play().then(
    () => {
      if (deck !== decks[active] || loaded !== track) return;
      failures = 0;
      ramp(deck.gain, VOLUME, FADE);
      ramp(old.gain, 0, FADE);
      fadeTimer = setTimeout(() => old.el.pause(), FADE * 1000 + 100);
    },
    (e: unknown) => failed(e, deck, track),
  );
}

function failed(e: unknown, deck: Deck, track: Track) {
  // 끄거나 다른 곡으로 바꿔서 멈춘 것은 실패가 아니다
  if ((e as DOMException)?.name === "AbortError" || !on || deck !== decks[active] || loaded !== track) return;
  // 파일을 못 받으면 다음 곡으로. 모두 안 되거나 브라우저가 막으면 끈다
  if ((e as DOMException)?.name !== "NotAllowedError" && ++failures < tracks().length) next();
  else {
    failures = 0;
    loaded = null;
    pause();
    setOn(false);
  }
}

function next() {
  position[mode] = (position[mode] + 1) % tracks().length;
  crossfade();
}

function pause() {
  clearTimeout(fadeTimer);
  decks.forEach((d) => d.el.pause());
  void ctx?.suspend().catch(() => {});
}

function resume() {
  void ctx!.resume().catch(() => {});
  const track = tracks()[position[mode]];
  // 처음이거나, 꺼 둔 사이 화면이 바뀌었으면 그 화면의 곡으로
  if (loaded !== track) return crossfade();
  const deck = decks[active];
  ramp(decks[1 - active].gain, 0, 0.01);
  ramp(deck.gain, VOLUME, 0.5);
  deck.el.play().catch((e: unknown) => failed(e, deck, track));
}

/** 반드시 누르는 순간에 불러야 한다 (브라우저 자동재생 규칙) */
function turnOn() {
  try {
    if (!ctx) {
      build();
      const spare = decks[active].el;
      spare.src = SILENCE;
      void spare.play().catch(() => {});
    }
    setOn(true);
    resume();
  } catch {
    // 음악을 못 트는 브라우저여도 질문은 그대로 할 수 있어야 한다
    setOn(false);
  }
}

/** [시작하기]·[이어서 쓰기]: 전에 꺼 둔 사람에게는 틀지 않는다 */
export function startBgm() {
  if (!on && !loadBgmOff()) turnOn();
}

/** 음악 버튼. 끈 선택을 기억한다 */
export function toggleBgm() {
  saveBgmOff(on);
  if (on) stopBgm();
  else turnOn();
}

export function stopBgm() {
  if (!on) return;
  setOn(false);
  pause();
}

export function setBgmMode(m: BgmMode) {
  if (m === mode) return;
  mode = m;
  if (on && !document.hidden) crossfade();
}
