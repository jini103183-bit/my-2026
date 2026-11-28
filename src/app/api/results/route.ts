import { getDb } from "@/db/client";
import { createResultHandler } from "@/server/handlers/create-result";
import { withRateLimit } from "@/server/rate-limit";

// A-01 결과 저장 (docs/api_명세서.md). 누구나.
export const POST = withRateLimit("save", createResultHandler(getDb));
