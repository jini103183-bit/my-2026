"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "cn";

// 토스 디자인 규칙의 입력창 (docs/토스_디자인_규칙.md 5항) + 인라인 오류 패턴
// 둥글기 14, 바탕 rgba(0,23,51,.02), 테두리 rgba(2,32,71,.05), 여백 14×16, 글자 17/25.5 #333d4b
// 포커스: #8ac0ff 1px + #b8d9ff 3px 링. 오류: #e42939 13/19.5, aria-invalid + aria-describedby

const fieldBox =
  "w-full rounded-[14px] border border-tds-grey-opacity-100 bg-tds-field px-4 py-3.5 font-tds text-tds-t5 text-tds-grey-800 outline-none transition-shadow placeholder:text-tds-grey-400 focus:border-tds-focus focus:shadow-[0_0_0_3px_var(--color-tds-focus-ring)] disabled:opacity-50 aria-invalid:border-tds-red-500 aria-invalid:focus:shadow-[0_0_0_3px_rgba(240,68,82,0.2)]";

type FieldShellProps = {
  label: string;
  help?: ReactNode;
  error?: string;
  counter?: string;
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode;
};

function FieldShell({ label, help, error, counter, children }: FieldShellProps) {
  const id = useId();
  const helpId = `${id}-help`;
  const describedBy = error || help ? helpId : undefined;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="font-tds text-tds-t7 font-semibold text-tds-grey-700">
          {label}
        </label>
        {counter && <span className="font-tds text-tds-t7 text-tds-grey-500 tabular-nums">{counter}</span>}
      </div>
      {children({ id, describedBy, invalid: !!error })}
      {/* 오류 영역은 늘 붙여 두고 내용만 바꾼다 (aria-live) */}
      <p id={helpId} aria-live="polite" className={cn("min-h-[19.5px] font-tds text-tds-t7", error ? "text-tds-red-600" : "text-tds-grey-500")}>
        {error ?? help}
      </p>
    </div>
  );
}

type TextFieldProps = Omit<ComponentProps<"input">, "id"> & {
  label: string;
  help?: ReactNode;
  error?: string;
  counter?: string;
};

export function TdsTextField({ label, help, error, counter, className, ...props }: TextFieldProps) {
  return (
    <FieldShell label={label} help={help} error={error} counter={counter}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(fieldBox, "h-[54px]", className)}
          {...props}
        />
      )}
    </FieldShell>
  );
}

type TextAreaProps = Omit<ComponentProps<"textarea">, "id"> & {
  label: string;
  help?: ReactNode;
  error?: string;
  counter?: string;
};

export function TdsTextArea({ label, help, error, counter, className, ...props }: TextAreaProps) {
  return (
    <FieldShell label={label} help={help} error={error} counter={counter}>
      {({ id, describedBy, invalid }) => (
        <textarea
          id={id}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(fieldBox, "min-h-[80px] resize-y", className)}
          {...props}
        />
      )}
    </FieldShell>
  );
}
