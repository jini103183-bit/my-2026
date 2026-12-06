"use client";

import { useState } from "react";
import { CircleAlert } from "lucide-react";
import { TdsButton } from "@/components/tds/button";
import { AdminApiError, setAdminToken } from "@/app/admin/_lib/api";

// 오류는 토스트가 아니라 화면 안 배너로 (토스트 패턴: 오류에는 쓰지 않는다).
// 이유를 숨기지 않고, 다시 해 볼 버튼을 준다. 관리자 비밀값이 필요하면(401) 입력칸을 보여 준다.

export function ErrorBanner({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const [token, setToken] = useState("");
  const status = error instanceof AdminApiError ? error.status : 0;
  const message = error instanceof Error ? error.message : "문제가 생겼어요.";

  if (status === 401) {
    return (
      <form
        role="alert"
        className="flex flex-col gap-3 rounded-[20px] bg-white p-5"
        onSubmit={(e) => {
          e.preventDefault();
          setAdminToken(token.trim());
          onRetry();
        }}
      >
        <p className="text-tds-t5 font-bold text-tds-grey-800">관리자 비밀값이 필요해요</p>
        <p className="text-tds-t6 text-tds-grey-600">서버의 ADMIN_TOKEN 값을 넣어 주세요. 이 탭을 닫으면 잊어버려요.</p>
        <div className="flex gap-2">
          <input
            type="password"
            aria-label="관리자 비밀값"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="h-12 min-w-0 flex-1 rounded-[14px] border border-tds-grey-opacity-100 bg-tds-field px-4 text-tds-t5 outline-none focus:border-tds-focus focus:shadow-[0_0_0_3px_var(--color-tds-focus-ring)]"
          />
          <TdsButton type="submit" size="large">
            확인
          </TdsButton>
        </div>
      </form>
    );
  }

  return (
    <div role="alert" className="flex items-start gap-3 rounded-[20px] bg-white p-5">
      <CircleAlert className="mt-0.5 size-5 shrink-0 text-tds-red-500" aria-hidden="true" />
      <div className="flex flex-1 flex-col gap-3">
        <div>
          <p className="text-tds-t5 font-bold text-tds-grey-800">불러오지 못했어요</p>
          <p className="text-tds-t6 text-tds-grey-600">{message}</p>
        </div>
        <TdsButton variant="dark-weak" size="medium" className="self-start" onClick={onRetry}>
          다시 불러오기
        </TdsButton>
      </div>
    </div>
  );
}
