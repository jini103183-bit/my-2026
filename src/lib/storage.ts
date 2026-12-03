import { questionByKey } from "@/content/questions";
import { STEPS, type Draft } from "@/lib/draft";

// 이 폰(브라우저)에 기억해 두는 것 (docs/기능명세서.md F-02, F-06, F-12)
// 모든 함수는 예외를 던지지 않는다. 브라우저 저장소가 막혀 있으면 같은 화면 안에서만 메모리로 이어 간다(T-42).
export const KEYS = { draft: "my2026.draft", mine: "my2026.mine", invitedBy: "my2026.invitedBy", bgm: "my2026.bgm" } as const;

export type Mine = { shareCode: string; ownerToken: string };

type Key = (typeof KEYS)[keyof typeof KEYS];
const memory = new Map<Key, string>();

/** 테스트 전용: 메모리 저장분을 비운다 */
export function resetMemoryForTest(): void {
  memory.clear();
}

function ls(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

function write(key: Key, value: string): boolean {
  memory.set(key, value);
  try {
    const s = ls();
    if (!s) return false;
    s.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function read(key: Key): string | null {
  try {
    const v = ls()?.getItem(key);
    if (v != null) return v;
  } catch {
    // 막혀 있으면 메모리에서 읽는다
  }
  return memory.get(key) ?? null;
}

function remove(key: Key): void {
  memory.delete(key);
  try {
    ls()?.removeItem(key);
  } catch {
    // 무시
  }
}

function parse(raw: string | null): unknown {
  if (raw == null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function isStorageAvailable(): boolean {
  try {
    const s = ls();
    if (!s) return false;
    const probe = "my2026.probe";
    s.setItem(probe, "1");
    s.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

// ── 답하는 중인 draft ──

function isDraft(v: unknown): v is Draft {
  if (!v || typeof v !== "object") return false;
  const d = v as Record<string, unknown>;
  const keys = Object.keys(d).sort().join(",");
  if (keys !== "answers,nickname,step") return false;
  if (typeof d.nickname !== "string") return false;
  if (typeof d.step !== "number" || !Number.isInteger(d.step) || d.step < 0 || d.step >= STEPS.length) return false;
  if (!d.answers || typeof d.answers !== "object") return false;
  return Object.entries(d.answers as Record<string, unknown>).every(([qKey, a]) => {
    if (!questionByKey(qKey) || !a || typeof a !== "object") return false;
    const ans = a as Record<string, unknown>;
    return (
      Array.isArray(ans.choiceKeys) &&
      ans.choiceKeys.every((k) => typeof k === "string") &&
      typeof ans.note === "string"
    );
  });
}

export function loadDraft(): Draft | null {
  const v = parse(read(KEYS.draft));
  return isDraft(v) ? v : null;
}

export function saveDraft(d: Draft): boolean {
  return write(KEYS.draft, JSON.stringify(d));
}

export function clearDraft(): void {
  remove(KEYS.draft);
}

// ── 이 폰의 내 결과 (F-02) ──

export function loadMine(): Mine | null {
  const v = parse(read(KEYS.mine)) as Partial<Mine> | null;
  return v && typeof v.shareCode === "string" && typeof v.ownerToken === "string"
    ? { shareCode: v.shareCode, ownerToken: v.ownerToken }
    : null;
}

export function saveMine(m: Mine): boolean {
  return write(KEYS.mine, JSON.stringify(m));
}

export function clearMine(): void {
  remove(KEYS.mine);
}

// ── 초대한 사람 (F-12) ──

export function loadInvitedBy(): string | null {
  const v = read(KEYS.invitedBy);
  return v && /^[a-z0-9]{1,64}$/.test(v) ? v : null;
}

export function saveInvitedBy(code: string): boolean {
  return write(KEYS.invitedBy, code);
}

export function clearInvitedBy(): void {
  remove(KEYS.invitedBy);
}

// ── 배경 음악을 꺼 두었는지 ──

export function loadBgmOff(): boolean {
  return read(KEYS.bgm) === "off";
}

export function saveBgmOff(off: boolean): void {
  if (off) write(KEYS.bgm, "off");
  else remove(KEYS.bgm);
}
