import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { QUESTIONS } from "@/content/questions";
import { emptyDraft, toggleChoice } from "@/lib/draft";
import {
  KEYS,
  clearDraft,
  clearInvitedBy,
  clearMine,
  isStorageAvailable,
  loadDraft,
  loadInvitedBy,
  loadMine,
  resetMemoryForTest,
  saveDraft,
  saveInvitedBy,
  saveMine,
} from "@/lib/storage";

class FakeStorage {
  data = new Map<string, string>();
  broken = false;
  getItem(k: string) {
    if (this.broken) throw new Error("blocked");
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    if (this.broken) throw new Error("blocked");
    this.data.set(k, v);
  }
  removeItem(k: string) {
    if (this.broken) throw new Error("blocked");
    this.data.delete(k);
  }
}

let store: FakeStorage;
const g = globalThis as { localStorage?: unknown };

beforeEach(() => {
  store = new FakeStorage();
  g.localStorage = store;
  resetMemoryForTest();
});
afterEach(() => {
  delete g.localStorage;
});

const q1 = QUESTIONS[0];
const sample = () => ({ ...toggleChoice(emptyDraft("하늘"), q1.key, q1.choices[0].key).draft, step: 4 });

describe("draft 저장 (F-06 이어하기)", () => {
  test("저장 후 읽으면 같은 값", () => {
    expect(saveDraft(sample())).toBe(true);
    expect(loadDraft()).toEqual(sample());
    expect(store.data.has(KEYS.draft)).toBe(true);
  });

  test("지우면 null", () => {
    saveDraft(sample());
    clearDraft();
    expect(loadDraft()).toBeNull();
  });

  test("깨진 JSON이면 null", () => {
    store.data.set(KEYS.draft, "{oops");
    expect(loadDraft()).toBeNull();
  });

  test("옛 구조(wordsThisYear 등)로 저장된 draft는 null", () => {
    store.data.set(KEYS.draft, JSON.stringify({ nickname: "별", step: 3, wordsThisYear: [], wordsNextYear: [], answers: {} }));
    expect(loadDraft()).toBeNull();
    store.data.set(KEYS.draft, JSON.stringify({ nickname: "별", step: 3, answers: { y01_weather: { optionKey: "x", note: "" } } }));
    expect(loadDraft()).toBeNull();
  });

  test("칸 번호가 범위를 벗어나면 null", () => {
    store.data.set(KEYS.draft, JSON.stringify({ ...emptyDraft("별"), step: 99 }));
    expect(loadDraft()).toBeNull();
  });

  test("T-42 저장소가 막혀도 예외 없이 false, 같은 화면 안에서는 메모리로 이어진다", () => {
    store.broken = true;
    expect(isStorageAvailable()).toBe(false);
    expect(saveDraft(sample())).toBe(false);
    expect(loadDraft()).toEqual(sample());
    expect(() => clearDraft()).not.toThrow();
    expect(loadDraft()).toBeNull();
  });

  test("localStorage 자체가 없어도 예외 없음", () => {
    delete g.localStorage;
    expect(isStorageAvailable()).toBe(false);
    expect(saveDraft(sample())).toBe(false);
    expect(loadDraft()).toEqual(sample());
  });
});

describe("내 결과, 초대한 사람 (F-02, F-12에서 씀)", () => {
  test("내 결과 저장·읽기·지우기", () => {
    saveMine({ shareCode: "k3x9q7m2vt8p", ownerToken: "tok" });
    expect(loadMine()).toEqual({ shareCode: "k3x9q7m2vt8p", ownerToken: "tok" });
    clearMine();
    expect(loadMine()).toBeNull();
  });

  test("초대한 사람 저장·읽기·지우기", () => {
    saveInvitedBy("k3x9q7m2vt8p");
    expect(loadInvitedBy()).toBe("k3x9q7m2vt8p");
    clearInvitedBy();
    expect(loadInvitedBy()).toBeNull();
  });

  test("모양이 맞지 않는 내 결과는 null", () => {
    store.data.set(KEYS.mine, JSON.stringify({ shareCode: 1 }));
    expect(loadMine()).toBeNull();
  });
});
