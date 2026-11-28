import { getDb } from "@/db/client";
import { createResultHandler } from "@/server/handlers/create-result";

// A-01 결과 저장 (docs/api_명세서.md). 누구나.
export const POST = createResultHandler(getDb);
