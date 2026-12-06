"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ExternalLink, Trash2 } from "lucide-react";
import { TdsButton } from "@/components/tds/button";
import { TdsConfirmDialog } from "@/components/tds/confirm-dialog";
import { Card, Skeleton } from "@/components/tds/misc";
import { TdsTextArea, TdsTextField } from "@/components/tds/text-field";
import { useToast } from "@/components/tds/toast";
import { questionByKey } from "@/content/questions";
import { NOTE_MAX } from "@/lib/draft";
import { NICKNAME_MAX } from "@/lib/nickname";
import { ErrorBanner } from "@/app/admin/_components/error-banner";
import {
  AdminApiError,
  adminApi,
  dateInputValue,
  endOfDaySeoul,
  shortDate,
  type AdminDetail,
} from "@/app/admin/_lib/api";

// 항목 하나를 등록·고치기·지우기 하는 화면.
// 패턴: 인라인 오류(칸 아래, 칸을 떠날 때 검사, 고치는 방법을 말해 줌), 확인 다이얼로그(지우기),
//       토스트(성공만), 스켈레톤(불러오는 중). 버튼은 화면 아래 고정(FixedBottomCTA).

const len = (s: string) => Array.from(s).length;

function checkNickname(v: string): string | undefined {
  const t = v.trim();
  if (!t) return "이름을 적어 주세요. 1~10자까지 돼요.";
  if (len(t) > NICKNAME_MAX) return `이름은 ${NICKNAME_MAX}자까지예요. ${len(t) - NICKNAME_MAX}자를 줄여 주세요.`;
}
function checkExpires(v: string): string | undefined {
  if (!v) return "보관 기한 날짜를 골라 주세요.";
  if (Number.isNaN(Date.parse(v))) return "날짜를 2027-01-31 모양으로 골라 주세요.";
}
function checkNote(v: string): string | undefined {
  if (len(v.trim()) > NOTE_MAX) return `한마디는 ${NOTE_MAX}자까지예요. ${len(v.trim()) - NOTE_MAX}자를 줄여 주세요.`;
}

function defaultExpiry(): string {
  return dateInputValue(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString());
}

export function ResultForm({ shareCode }: { shareCode?: string }) {
  const isNew = !shareCode;
  const router = useRouter();
  const toast = useToast();

  const [item, setItem] = useState<AdminDetail | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [nickname, setNickname] = useState("");
  const [expires, setExpires] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    if (!shareCode) return;
    setLoadError(null);
    try {
      const d = await adminApi.get(shareCode);
      setItem(d);
      setNickname(d.nickname);
      setExpires(dateInputValue(d.expiresAt));
      setNotes(Object.fromEntries(d.answers.map((a) => [a.questionKey, a.note])));
    } catch (e) {
      setLoadError(e);
    }
  };
  // 새 항목의 기본 보관 기한(30일 뒤)은 화면이 뜬 뒤에 채운다 (미리 그릴 때 현재 시각을 쓰지 않게)
  useEffect(() => {
    if (isNew) setExpires((v) => v || defaultExpiry());
  }, [isNew]);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shareCode]);

  const changedNotes = useMemo(() => {
    if (!item) return {};
    const out: Record<string, string> = {};
    for (const a of item.answers) if ((notes[a.questionKey] ?? "") !== a.note) out[a.questionKey] = notes[a.questionKey] ?? "";
    return out;
  }, [item, notes]);

  const dirty =
    isNew ||
    (item !== null &&
      (nickname.trim() !== item.nickname || expires !== dateInputValue(item.expiresAt) || Object.keys(changedNotes).length > 0));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const next: Record<string, string | undefined> = { nickname: checkNickname(nickname), expiresAt: checkExpires(expires) };
    for (const [k, v] of Object.entries(changedNotes)) next[`note:${k}`] = checkNote(v);
    setErrors(next);
    const firstBad = Object.entries(next).find(([, v]) => v)?.[0];
    if (firstBad) {
      document.querySelector<HTMLElement>(`[data-field="${firstBad}"] input, [data-field="${firstBad}"] textarea`)?.focus();
      return;
    }
    setSaving(true);
    try {
      if (isNew) {
        const created = await adminApi.create({ nickname: nickname.trim(), expiresAt: endOfDaySeoul(expires) });
        toast(`‘${created.nickname}’ 결과를 등록했어요`);
        // 지나간 화면은 숨겨진 채 상태가 남으므로, 다음에 "새로 등록"을 눌렀을 때 빈 칸으로 보이게 비운다
        setNickname("");
        setExpires(defaultExpiry());
        setErrors({});
        router.push("/admin");
      } else {
        const updated = await adminApi.update(shareCode!, {
          nickname: nickname.trim(),
          expiresAt: expires !== dateInputValue(item!.expiresAt) ? endOfDaySeoul(expires) : undefined,
          notes: Object.keys(changedNotes).length ? changedNotes : undefined,
        });
        setItem(updated);
        setNotes(Object.fromEntries(updated.answers.map((a) => [a.questionKey, a.note])));
        toast("저장했어요");
      }
    } catch (err) {
      if (err instanceof AdminApiError && Object.keys(err.fields).length) {
        setErrors((prev) => ({ ...prev, ...err.fields }));
      }
      setFormError(err instanceof Error ? err.message : "저장하지 못했어요.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      await adminApi.remove(shareCode!);
      setConfirmOpen(false);
      toast(`‘${item?.nickname}’ 결과를 지웠어요`);
      router.push("/admin");
    } catch (err) {
      setConfirmOpen(false);
      setFormError(err instanceof Error ? err.message : "지우지 못했어요.");
      setDeleting(false);
    }
  }

  const title = isNew ? "새 결과 등록" : "결과 고치기";

  return (
    <main className="mx-auto flex max-w-[600px] flex-col gap-4 px-5 pt-4 pb-36 md:px-6 md:pt-6">
      <Link
        href="/admin"
        className="-ml-2 flex w-fit items-center gap-0.5 rounded-[8px] py-1 pr-2 text-tds-t6 font-medium text-tds-grey-600 outline-none hover:text-tds-grey-900 focus-visible:ring-3 focus-visible:ring-tds-focus-ring"
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
        목록
      </Link>
      <h1 className="text-tds-t3 font-bold text-tds-grey-900">{title}</h1>

      {loadError ? (
        <ErrorBanner error={loadError} onRetry={() => void load()} />
      ) : !isNew && !item ? (
        <FormSkeleton />
      ) : (
        <form id="result-form" noValidate onSubmit={submit} className="flex flex-col gap-4">
          {formError && (
            <div role="alert" className="rounded-[14px] bg-tds-red-weak px-4 py-3 text-tds-t6 font-medium text-tds-red-600">
              {formError}
            </div>
          )}

          <Card className="flex flex-col gap-3 p-5 md:p-6">
            <h2 className="text-tds-t5 font-bold text-tds-grey-900">기본 정보</h2>
            <div data-field="nickname">
              <TdsTextField
                label="이름"
                name="nickname"
                autoComplete="off"
                placeholder="예: 진이"
                value={nickname}
                counter={`${len(nickname.trim())}/${NICKNAME_MAX}`}
                error={errors.nickname}
                help="결과 영수증 맨 위에 보이는 이름이에요."
                onChange={(e) => {
                  setNickname(e.target.value);
                  if (errors.nickname) setErrors((p) => ({ ...p, nickname: checkNickname(e.target.value) }));
                }}
                onBlur={() => setErrors((p) => ({ ...p, nickname: checkNickname(nickname) }))}
              />
            </div>
            <div data-field="expiresAt">
              <TdsTextField
                label="보관 기한"
                type="date"
                name="expiresAt"
                value={expires}
                error={errors.expiresAt}
                help="이 날이 지나면 자동으로 지워져요."
                onChange={(e) => {
                  setExpires(e.target.value);
                  if (errors.expiresAt) setErrors((p) => ({ ...p, expiresAt: checkExpires(e.target.value) }));
                }}
                onBlur={() => setErrors((p) => ({ ...p, expiresAt: checkExpires(expires) }))}
              />
            </div>
          </Card>

          {item && (
            <Card className="p-5 md:p-6">
              <h2 className="text-tds-t5 font-bold text-tds-grey-900">저장된 정보</h2>
              <dl className="mt-2">
                <InfoRow label="링크 번호">
                  <a
                    href={`/r/${item.shareCode}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-tds-blue-600 underline-offset-2 hover:underline"
                  >
                    {item.shareCode}
                    <ExternalLink className="size-3.5" aria-label="새 탭에서 결과 열기" />
                  </a>
                </InfoRow>
                <InfoRow label="만든 날">{shortDate(item.createdAt)}</InfoRow>
                <InfoRow label="답">{item.answerCount}개</InfoRow>
              </dl>
            </Card>
          )}

          {item && item.answers.length > 0 && (
            <Card className="flex flex-col gap-3 p-5 md:p-6">
              <div>
                <h2 className="text-tds-t5 font-bold text-tds-grey-900">한마디</h2>
                <p className="text-tds-t7 text-tds-grey-500">질문마다 남긴 한마디를 고칠 수 있어요. 고른 답은 바꾸지 않아요.</p>
              </div>
              {item.answers.map((a) => {
                const q = questionByKey(a.questionKey);
                const v = notes[a.questionKey] ?? "";
                const key = `note:${a.questionKey}`;
                return (
                  <div key={a.questionKey} data-field={key}>
                    <TdsTextArea
                      label={q?.title ?? a.questionKey}
                      rows={1}
                      value={v}
                      placeholder="한마디 없음"
                      counter={`${len(v.trim())}/${NOTE_MAX}`}
                      error={errors[key] ?? errors.notes}
                      onChange={(e) => {
                        setNotes((p) => ({ ...p, [a.questionKey]: e.target.value }));
                        if (errors[key]) setErrors((p) => ({ ...p, [key]: checkNote(e.target.value) }));
                      }}
                      onBlur={() => setErrors((p) => ({ ...p, [key]: checkNote(v) }))}
                    />
                  </div>
                );
              })}
            </Card>
          )}
        </form>
      )}

      {/* 화면 아래 고정 버튼 (FixedBottomCTA: 56 높이, 둥글기 16, 두 개면 간격 8) */}
      {(isNew || item) && (
        <div className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-tds-grey-100 from-60% to-transparent pt-6 pb-[max(20px,env(safe-area-inset-bottom))]">
          <div className="mx-auto flex max-w-[600px] gap-2 px-5 md:px-6">
            {!isNew && (
              <TdsButton
                type="button"
                variant="danger-weak"
                size="xlarge"
                className="px-5"
                onClick={() => setConfirmOpen(true)}
                disabled={saving}
              >
                <Trash2 aria-hidden="true" />
                지우기
              </TdsButton>
            )}
            <TdsButton type="submit" form="result-form" size="xlarge" block loading={saving} disabled={!dirty}>
              {isNew ? "등록하기" : dirty ? "저장하기" : "바뀐 내용 없음"}
            </TdsButton>
          </div>
        </div>
      )}

      {item && (
        <TdsConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          tone="danger"
          title={`‘${item.nickname}’ 결과를 지울까요?`}
          description={`답 ${item.answerCount}개와 비교 기록도 함께 지워지고, 되돌릴 수 없어요.`}
          confirmLabel="지우기"
          loading={deleting}
          onConfirm={() => void remove()}
        />
      )}
    </main>
  );
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-tds-grey-100 py-3 text-tds-t6 last:border-0">
      <dt className="text-tds-grey-600">{label}</dt>
      <dd className="font-medium text-tds-grey-800 tabular-nums">{children}</dd>
    </div>
  );
}

/** 주소의 번호를 읽기 전까지 보여 주는 화면 (admin/[shareCode]/loading.tsx) */
export function ResultFormLoading() {
  return (
    <main className="mx-auto flex max-w-[600px] flex-col gap-4 px-5 pt-4 pb-36 md:px-6 md:pt-6">
      <Skeleton className="h-7 w-14" />
      <Skeleton className="h-8 w-32" />
      <FormSkeleton />
    </main>
  );
}

function FormSkeleton() {
  return (
    <Card aria-busy="true" className="flex flex-col gap-5 p-5 md:p-6">
      <p role="status" className="sr-only">
        불러오는 중이에요
      </p>
      <Skeleton className="h-6 w-24" />
      {[0, 1].map((i) => (
        <div key={i} className="flex flex-col gap-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-[54px] w-full rounded-[14px]" />
        </div>
      ))}
    </Card>
  );
}
