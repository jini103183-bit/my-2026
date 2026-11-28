"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

// 결과를 불러오다 실패했을 때 (기능명세서 F-08, T-41)
export default function ResultError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <p className="text-base font-semibold" role="alert">
        결과를 불러오지 못했어요.
      </p>
      <Button type="button" onClick={() => retry()} className="h-12 rounded-full px-8 text-base font-bold">
        다시 시도
      </Button>
    </main>
  );
}
