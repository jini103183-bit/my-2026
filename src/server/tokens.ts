import { createHash, randomBytes, randomInt } from "node:crypto";

// 결과 링크 번호와 주인 확인 비밀값 (docs/plan.md Global Constraints, erd.md)
const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
const SHARE_CODE_LENGTH = 12;

/** 추측할 수 없는 결과 링크 번호: 영어 소문자+숫자 12자, 암호용 난수 */
export function newShareCode(): string {
  for (;;) {
    let code = "";
    for (let i = 0; i < SHARE_CODE_LENGTH; i++) code += ALPHABET[randomInt(ALPHABET.length)];
    if (!code.startsWith("fake")) return code; // 가짜 데이터 주소와 섞이지 않게
  }
}

/** 주인 확인 비밀값: 32바이트, 저장할 때 한 번만 돌려준다 */
export function newOwnerToken(): string {
  return randomBytes(32).toString("base64url");
}

/** 서버에는 비밀값 원문 대신 이 값만 저장한다 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
