import { detect } from "./detector";
import { getMapping, saveToken } from "./db";

const norm = (v: string) => v.toLowerCase().replace(/\s+/g, " ").trim();

export function mask(documentId: string, text: string): string {
  const mapping = getMapping(documentId);
  const valueToToken = new Map<string, string>();
  const counters: Record<string, number> = {};
  for (const [token, value] of Object.entries(mapping)) {
    valueToToken.set(norm(value), token);
    const m = /^\[([A-Z]+)_(\d+)\]$/.exec(token);
    if (m) counters[m[1]] = Math.max(counters[m[1]] ?? 0, Number(m[2]));
  }

  let out = "", cur = 0;
  for (const s of detect(text)) {
    let token = valueToToken.get(norm(s.value));
    if (!token) {
      counters[s.type] = (counters[s.type] ?? 0) + 1;
      token = `[${s.type}_${counters[s.type]}]`;
      valueToToken.set(norm(s.value), token);
      saveToken(documentId, token, s.value);
    }
    out += text.slice(cur, s.start) + token;
    cur = s.end;
  }
  return out + text.slice(cur);
}

export function rehydrate(documentId: string, text: string): string {
  const mapping = getMapping(documentId);
  return text.replace(/\[[A-Z]+_\d+\]/g, t => mapping[t] ?? t);
}

export function assertNoLeak(documentId: string, payload: string) {
  const hay = payload.toLowerCase();
  for (const value of Object.values(getMapping(documentId))) {
    if (hay.includes(value.toLowerCase())) {
      throw new Error("PII LEAK BLOCKED: raw value found in outbound payload");
    }
  }
}