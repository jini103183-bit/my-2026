/**
 * 화면을 그리기 전에 바로 실행되는 짧은 스크립트 (Next.js 문서 'Preventing Flash' 방식).
 * 브라우저에서 다시 그릴 때는 실행하지 않도록 type을 바꾼다.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
