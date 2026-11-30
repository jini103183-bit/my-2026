import { z } from "zod";
import { QUESTIONS, questionByKey } from "@/content/questions";
import { MAX_CHOICES, NOTE_MAX } from "@/lib/draft";
import { normalizeNickname } from "@/lib/nickname";

// 결과 저장 입력 검사 (docs/api_명세서.md A-01 "보내는 데이터"). 화면과 서버가 같이 쓴다.

const shape = z.object({
  nickname: z.string(),
  answers: z.array(
    z.object({
      questionKey: z.string(),
      choiceKeys: z.array(z.string()),
      note: z.string().optional(),
    }),
  ),
  invitedByShareCode: z.string().optional(),
});

export type ResultInput = z.input<typeof shape>;
export type ValidResultInput = {
  nickname: string;
  answers: Array<{ questionKey: string; choiceKeys: string[]; note: string }>;
  invitedByShareCode?: string;
};
export type ValidationError = "INVALID_NICKNAME" | "INVALID_ANSWERS" | "NOTE_TOO_LONG";

/** 줄바꿈은 공백 하나로, 앞뒤 공백은 지운다 */
function cleanNote(note: string): string {
  return note.replace(/\s*[\r\n]+\s*/g, " ").trim();
}

export function validateResultInput(
  raw: unknown,
): { ok: true; data: ValidResultInput } | { ok: false; error: ValidationError } {
  const parsed = shape.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "INVALID_ANSWERS" };
  const input = parsed.data;

  const nick = normalizeNickname(input.nickname);
  if (nick.error) return { ok: false, error: "INVALID_NICKNAME" };

  if (input.invitedByShareCode !== undefined && !/^[a-z0-9]{12}$/.test(input.invitedByShareCode)) {
    return { ok: false, error: "INVALID_ANSWERS" };
  }

  const answers = input.answers.map((a) => ({ ...a, note: cleanNote(a.note ?? "") }));
  if (answers.some((a) => Array.from(a.note).length > NOTE_MAX)) return { ok: false, error: "NOTE_TOO_LONG" };

  // 질문 25개 모두, 질문마다 한 번, 그 질문의 선택지 0~3개(0개면 한마디 필수), 중복 없음
  if (answers.length !== QUESTIONS.length) return { ok: false, error: "INVALID_ANSWERS" };
  const seen = new Set<string>();
  for (const a of answers) {
    const q = questionByKey(a.questionKey);
    if (!q || seen.has(a.questionKey)) return { ok: false, error: "INVALID_ANSWERS" };
    seen.add(a.questionKey);
    const n = a.choiceKeys.length;
    if (n > MAX_CHOICES || new Set(a.choiceKeys).size !== n) return { ok: false, error: "INVALID_ANSWERS" };
    if (n === 0 && a.note === "") return { ok: false, error: "INVALID_ANSWERS" };
    if (!a.choiceKeys.every((k) => q.choices.some((c) => c.key === k))) return { ok: false, error: "INVALID_ANSWERS" };
  }

  return {
    ok: true,
    data: {
      nickname: nick.value,
      answers,
      ...(input.invitedByShareCode ? { invitedByShareCode: input.invitedByShareCode } : {}),
    },
  };
}
