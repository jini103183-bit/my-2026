"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronRight, Inbox, Plus, Search, SearchX, X } from "lucide-react";
import { cn } from "cn";
import { TdsButton, tdsButton } from "@/components/tds/button";
import { Card, Skeleton, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TdsBadge } from "@/components/tds/misc";
import { ErrorBanner } from "@/app/admin/_components/error-banner";
import { adminApi, shortDate, type AdminRow } from "@/app/admin/_lib/api";

// 목록 화면: DB에 쌓인 결과를 표로 본다.
// 패턴: 데이터 테이블(정렬·aria-sort·숫자 오른쪽·머리글 고정, 작은 화면은 카드형 목록),
//       스켈레톤(로딩), 빈 화면(처음부터 없음 / 검색 결과 없음 구분), 오류는 배너.

type SortKey = "nickname" | "answerCount" | "createdAt" | "expiresAt";
type Sort = { key: SortKey; dir: "asc" | "desc" };

const COLUMNS: Array<{ key: SortKey; label: string; numeric?: boolean }> = [
  { key: "nickname", label: "이름" },
  { key: "answerCount", label: "답", numeric: true },
  { key: "createdAt", label: "만든 날" },
  { key: "expiresAt", label: "보관 기한" },
];

const DAY = 24 * 60 * 60 * 1000;

function expiryBadge(iso: string) {
  const left = new Date(iso).getTime() - Date.now();
  if (left < 0) return <TdsBadge tone="grey">기한 지남</TdsBadge>;
  if (left < 7 * DAY) return <TdsBadge tone="red">{Math.ceil(left / DAY)}일 남음</TdsBadge>;
  return null;
}

export default function AdminListPage() {
  const router = useRouter();
  const [items, setItems] = useState<AdminRow[] | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim());
  const [sort, setSort] = useState<Sort>({ key: "createdAt", dir: "desc" });

  const load = useCallback(async (q: string) => {
    setError(null);
    try {
      setItems(await adminApi.list(q));
    } catch (e) {
      setError(e);
    }
  }, []);

  useEffect(() => {
    // 검색어가 바뀌면 다시 불러온다 (입력이 멈춘 뒤)
    const t = setTimeout(() => void load(deferredQuery), deferredQuery ? 250 : 0);
    return () => clearTimeout(t);
  }, [deferredQuery, load]);

  const sorted = useMemo(() => {
    if (!items) return null;
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...items].sort((a, b) => {
      const x = a[sort.key];
      const y = b[sort.key];
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "ko")) * dir;
    });
  }, [items, sort]);

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "nickname" ? "asc" : "desc" }));

  const loading = items === null && !error;

  return (
    <main className="mx-auto flex max-w-[960px] flex-col gap-5 px-5 pt-7 pb-16 md:px-6 md:pt-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-tds-t3 font-bold text-tds-grey-900">결과 관리</h1>
          <p className="mt-1 text-tds-t6 text-tds-grey-600" aria-live="polite">
            {items ? (deferredQuery ? `검색 결과 ${items.length}개` : `모두 ${items.length}개`) : " "}
          </p>
        </div>
        <Link href="/admin/new" className={tdsButton({ variant: "primary", size: "medium" })}>
          <Plus aria-hidden="true" />
          새로 등록
        </Link>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-tds-grey-400" aria-hidden="true" />
        <input
          type="search"
          aria-label="이름으로 찾기"
          placeholder="이름으로 찾기"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-12 w-full rounded-[14px] border border-transparent bg-white pr-11 pl-11 text-tds-t5 text-tds-grey-800 outline-none placeholder:text-tds-grey-400 focus:border-tds-focus focus:shadow-[0_0_0_3px_var(--color-tds-focus-ring)] [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            aria-label="검색어 지우기"
            onClick={() => setQuery("")}
            className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-full bg-tds-grey-300 text-white outline-none hover:bg-tds-grey-400 focus-visible:ring-3 focus-visible:ring-tds-focus-ring"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {error ? (
        <ErrorBanner error={error} onRetry={() => void load(deferredQuery)} />
      ) : loading ? (
        <LoadingList />
      ) : sorted && sorted.length === 0 ? (
        deferredQuery ? (
          <EmptyState
            icon={<SearchX aria-hidden="true" />}
            title={`‘${deferredQuery}’에 맞는 결과가 없어요`}
            desc="이름을 다르게 적어 보거나 검색어를 지워 보세요."
            action={
              <TdsButton variant="dark-weak" size="medium" onClick={() => setQuery("")}>
                검색어 지우기
              </TdsButton>
            }
          />
        ) : (
          <EmptyState
            icon={<Inbox aria-hidden="true" />}
            title="아직 쌓인 결과가 없어요"
            desc="사람들이 질문에 답하면 여기에 쌓여요. 직접 하나 등록해 볼 수도 있어요."
            action={
              <TdsButton size="medium" onClick={() => router.push("/admin/new")}>
                <Plus aria-hidden="true" />새로 등록
              </TdsButton>
            }
          />
        )
      ) : (
        sorted && (
          <>
            {/* PC: 표 */}
            <Card className="hidden overflow-hidden md:block">
              <div className="max-h-[calc(100dvh-260px)] overflow-auto">
                <Table>
                  <caption className="sr-only">결과 목록. 열 머리글을 누르면 정렬돼요.</caption>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      {COLUMNS.map((c) => {
                        const active = sort.key === c.key;
                        const Icon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
                        return (
                          <TableHead
                            key={c.key}
                            scope="col"
                            aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                            className={cn(c.numeric && "text-right", c.key === "nickname" && "pl-6")}
                          >
                            <button
                              type="button"
                              onClick={() => toggleSort(c.key)}
                              className={cn(
                                "-mx-1.5 inline-flex items-center gap-1 rounded-[6px] px-1.5 py-1 outline-none hover:text-tds-grey-800 focus-visible:ring-3 focus-visible:ring-tds-focus-ring",
                                active && "text-tds-grey-900",
                              )}
                            >
                              {c.label}
                              <Icon className={cn("size-3.5", !active && "opacity-40")} aria-hidden="true" />
                            </button>
                          </TableHead>
                        );
                      })}
                      <TableHead scope="col" className="w-px pr-6">
                        <span className="sr-only">고치기</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sorted.map((r) => (
                      <TableRow key={r.shareCode} className="cursor-pointer" onClick={() => router.push(`/admin/${r.shareCode}`)}>
                        <th scope="row" className="h-14 px-4 pl-6 text-left align-middle font-semibold text-tds-grey-900">
                          {r.nickname}
                          <span className="ml-2 font-mono text-tds-t7 font-normal text-tds-grey-500">{r.shareCode}</span>
                        </th>
                        <TableCell className="text-right tabular-nums">{r.answerCount}</TableCell>
                        <TableCell className="tabular-nums text-tds-grey-700">{shortDate(r.createdAt)}</TableCell>
                        <TableCell className="tabular-nums text-tds-grey-700">
                          <span className="inline-flex items-center gap-2">
                            {shortDate(r.expiresAt)}
                            {expiryBadge(r.expiresAt)}
                          </span>
                        </TableCell>
                        <TableCell className="pr-6">
                          <Link
                            href={`/admin/${r.shareCode}`}
                            onClick={(e) => e.stopPropagation()}
                            className={tdsButton({ variant: "dark-weak", size: "small" })}
                          >
                            고치기
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>

            {/* 휴대폰: 카드형 목록 (열이 많은 표는 작은 화면에서 목록으로) */}
            <Card className="md:hidden">
              <ul aria-label="결과 목록">
                {sorted.map((r) => (
                  <li key={r.shareCode} className="border-b border-tds-grey-100 last:border-0">
                    <Link
                      href={`/admin/${r.shareCode}`}
                      className="flex items-center gap-3 px-5 py-4 outline-none active:bg-tds-grey-50 focus-visible:bg-tds-grey-50"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-tds-t5 font-semibold text-tds-grey-900">{r.nickname}</span>
                          {expiryBadge(r.expiresAt)}
                        </div>
                        <p className="mt-0.5 text-tds-t7 text-tds-grey-500 tabular-nums">
                          답 {r.answerCount}개 · {shortDate(r.createdAt)} 만듦 · {shortDate(r.expiresAt)}까지
                        </p>
                      </div>
                      <ChevronRight className="size-5 shrink-0 text-tds-grey-400" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          </>
        )
      )}
    </main>
  );
}

function EmptyState({ icon, title, desc, action }: { icon: React.ReactNode; title: string; desc: string; action: React.ReactNode }) {
  return (
    <Card className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-tds-grey-100 text-tds-grey-500 [&_svg]:size-7">{icon}</span>
      <h2 className="mt-4 text-tds-t4 font-bold text-tds-grey-900">{title}</h2>
      <p className="mt-1.5 max-w-[320px] text-tds-t6 text-tds-grey-600">{desc}</p>
      <div className="mt-6">{action}</div>
    </Card>
  );
}

/** 스켈레톤: 실제 목록과 같은 모양. 읽기 프로그램에는 '불러오는 중' 한 번만 */
function LoadingList() {
  return (
    <Card aria-busy="true" className="overflow-hidden">
      <p role="status" className="sr-only">
        결과 목록을 불러오는 중이에요
      </p>
      <div className="hidden h-11 bg-tds-grey-50 md:block" aria-hidden="true" />
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-tds-grey-100 px-5 py-4 last:border-0 md:h-14 md:px-6 md:py-0">
          <div className="flex flex-1 flex-col gap-2 md:flex-row md:items-center md:gap-3">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-44 md:w-28" />
          </div>
          <Skeleton className="hidden h-4 w-8 md:block" />
          <Skeleton className="hidden h-4 w-24 md:block" />
          <Skeleton className="hidden h-4 w-24 md:block" />
          <Skeleton className="h-8 w-5 md:w-16" />
        </div>
      ))}
    </Card>
  );
}
