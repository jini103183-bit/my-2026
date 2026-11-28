import { getDb } from "@/db/client";
import { createPairHandler } from "@/server/handlers/create-pair";
import { withRateLimit } from "@/server/rate-limit";

// A-04 비교 짝 만들기 (docs/api_명세서.md). 주인(내 결과) + 링크 가진 사람(상대 결과).
export const POST = withRateLimit("other", createPairHandler(getDb));
