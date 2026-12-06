"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { CircleCheck } from "lucide-react";

// 토스 디자인 규칙의 토스트 (docs/토스_디자인_규칙.md 7항) + 토스트 패턴
// 위쪽, 3초 뒤 사라짐, 알약형(둥글기 100), 여백 14×20, 16/24.
// 늘 붙어 있는 aria-live="polite" 영역에 넣고, 마우스·포커스가 올라가 있는 동안은 타이머를 멈춘다.
// 성공 알림에만 쓴다. 오류는 화면 안 배너로 보여 준다.

type Toast = { id: number; message: string };
const ToastContext = createContext<(message: string) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

const DURATION = 3000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);
  const show = useCallback((message: string) => {
    const id = nextId.current++;
    setToasts((t) => [...t.slice(-2), { id, message }]);
  }, []);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        aria-live="polite"
        role="status"
        className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex flex-col items-center gap-2 px-5"
      >
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDone={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onDone }: { toast: Toast; onDone: (id: number) => void }) {
  const [paused, setPaused] = useState(false);
  const left = useRef(DURATION);
  useEffect(() => {
    if (paused) return;
    const started = Date.now();
    const timer = setTimeout(() => onDone(toast.id), left.current);
    return () => {
      clearTimeout(timer);
      left.current -= Date.now() - started;
    };
  }, [paused, toast.id, onDone]);

  return (
    <div
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="pointer-events-auto flex items-center gap-2 rounded-full bg-tds-grey-800/95 px-5 py-3.5 font-tds text-[16px] leading-6 font-medium text-white shadow-[0_8px_24px_rgba(0,12,30,0.16)] outline-none animate-in fade-in-0 slide-in-from-top-2"
    >
      <CircleCheck className="size-5 shrink-0 text-tds-green-500" aria-hidden="true" />
      {toast.message}
    </div>
  );
}
