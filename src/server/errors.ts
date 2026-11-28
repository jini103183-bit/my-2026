// API 오류 응답 (docs/api_명세서.md "안 될 때 주고받는 응답"). message는 화면에 그대로 보여준다.
export const API_MESSAGES = {
  INVALID_NICKNAME: "부를 이름을 1~10자로 적어 주세요.",
  INVALID_ANSWERS: "답하지 않은 질문이 있어요.",
  NOTE_TOO_LONG: "한마디는 40자까지 적을 수 있어요.",
  SAME_RESULT: "내 결과와는 비교할 수 없어요.",
  BAD_REQUEST: "요청이 올바르지 않아요.",
  NOT_OWNER: "이 폰에서 만든 결과가 아니에요.",
  NOT_FOUND: "이 링크를 찾을 수 없어요. 받은 링크를 다시 확인해 주세요.",
  TOO_MANY_REQUESTS: "잠시 후 다시 시도해 주세요.",
  SERVER_ERROR: "저장하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.",
} as const;

export type ApiErrorCode = keyof typeof API_MESSAGES;

export function apiError(status: number, code: ApiErrorCode): Response {
  return Response.json({ error: code, message: API_MESSAGES[code] }, { status });
}
