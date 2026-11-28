import { mask, assertNoLeak } from "./masker";
import { recordPayload } from "../dev/payloadLog";
import { safeLog } from "./safeLog";

const baseUrl = () => process.env.LLM_BASE_URL ?? "http://localhost:4010";

async function post(path: string, documentId: string, body: object) {
  const raw = JSON.stringify(body);
  assertNoLeak(documentId, raw); 
  if (process.env.NODE_ENV !== "production") recordPayload(path, raw);
  safeLog("LLM request", path, raw);
  const res = await fetch(baseUrl() + path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: raw,
  });
  if (!res.ok) throw new Error(`LLM HTTP ${res.status}`);
  return res.json();
}

export const maskedLlmClient = {
  complete(documentId: string, text: string, instructions: string) {
    return post("/v1/complete", documentId, { instructions, input: mask(documentId, text) });
  },
  embed(documentId: string, text: string) {
    return post("/v1/embed", documentId, { input: mask(documentId, text) });
  },
};