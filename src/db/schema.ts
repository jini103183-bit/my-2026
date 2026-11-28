import { sql } from "drizzle-orm";
import { check, pgTable, text, timestamp, unique, uuid, type AnyPgColumn } from "drizzle-orm/pg-core";

// docs/erd.md (2026-11-27 질문 구조 변경 후): results, result_answers, result_pairs

/** 한 사람이 한 번 끝까지 쓴 편지 */
export const results = pgTable("results", {
  id: uuid("id").primaryKey().defaultRandom(),
  shareCode: text("share_code").notNull().unique(),
  ownerTokenHash: text("owner_token_hash").notNull(),
  nickname: text("nickname").notNull(),
  invitedByResultId: uuid("invited_by_result_id").references((): AnyPgColumn => results.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

/** 질문 20개의 답: 질문마다 한 줄, 고른 번호 1~3개(고른 순서)와 한마디 */
export const resultAnswers = pgTable(
  "result_answers",
  {
    resultId: uuid("result_id")
      .notNull()
      .references(() => results.id, { onDelete: "cascade" }),
    questionKey: text("question_key").notNull(),
    choiceKeys: text("choice_keys").array().notNull(),
    note: text("note").notNull().default(""),
  },
  (t) => [unique("result_answers_result_question").on(t.resultId, t.questionKey)],
);

/** 서로 비교할 수 있게 연결된 두 결과. 한 쌍은 한 줄, 번호가 작은 쪽이 a */
export const resultPairs = pgTable(
  "result_pairs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    resultAId: uuid("result_a_id")
      .notNull()
      .references(() => results.id, { onDelete: "cascade" }),
    resultBId: uuid("result_b_id")
      .notNull()
      .references(() => results.id, { onDelete: "cascade" }),
    madeBy: text("made_by", { enum: ["invite", "link_open"] }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique("result_pairs_a_b").on(t.resultAId, t.resultBId),
    check("result_pairs_a_lt_b", sql`${t.resultAId} < ${t.resultBId}`),
    check("result_pairs_made_by", sql`${t.madeBy} in ('invite', 'link_open')`),
  ],
);

export const schema = { results, resultAnswers, resultPairs };
