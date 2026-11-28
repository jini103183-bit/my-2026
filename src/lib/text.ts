/**
 * 글자 수 제한. 이모지처럼 두 칸을 쓰는 글자가 반쪽으로 깨지지 않게 코드 포인트로 센다.
 * 닉네임(10자, F-01)과 한마디(40자, F-05)가 함께 쓴다.
 */
export function limitLength(raw: string, max: number): { value: string; cut: boolean } {
  const chars = Array.from(raw);
  if (chars.length <= max) return { value: raw, cut: false };
  return { value: chars.slice(0, max).join(""), cut: true };
}
