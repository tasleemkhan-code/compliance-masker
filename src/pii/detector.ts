export type Span = { start: number; end: number; type: string; value: string };

const STOP = new Set([
  "Investment","Agreement","Account","Number","Federal","Reserve","Wall","Street",
  "Fund","Index","Plan","Annual","Return","Risk","Market","Securities","Exchange",
  "Commission","Financial","Industry","Regulatory","Authority","Past","Performance",
  "Client","Advisor","Company","Terms","Conditions","Section","Dear","Sincerely",
  "Mutual","Bank","Wealth","Management","Disclosure","Newsletter","Contract",
  "Brochure","Update","Contact","Address","Phone","Email","Austin","Baker",
]);

const SIMPLE: { type: string; re: RegExp }[] = [
  { type: "SSN",     re: /\b\d{3}-\d{2}-\d{4}\b/g },
  { type: "EMAIL",   re: /\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b/g },
  { type: "PHONE",   re: /(?<!\d)(?:\+?1[-. ]?)?\(?\d{3}\)?[-. ]?\d{3}[-. ]\d{4}(?!\d)/g },
  { type: "ACCOUNT", re: /#?\bAC-\d{4,}\b/g },
  { type: "ACCOUNT", re: /(?<![\d$,.])\b\d{8,17}\b(?![\d,.])/g },
  {
    type: "ADDRESS",
    re: /\b\d{1,5}\s+(?:[A-Z][a-z]+\s){1,3}(?:Street|St|Avenue|Ave|Road|Rd|Lane|Ln|Drive|Dr|Boulevard|Blvd)\b\.?(?:,\s*[A-Z][a-z]+(?:\s[A-Z][a-z]+)?,?\s*[A-Z]{2}\s*\d{5})?/g,
  },
];

const DOLLAR = /\$\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:million|billion|thousand|[kKM]))?/g;
const CAP_RUN = /\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+\b/g;
const TITLED = /\b(?:Mr|Mrs|Ms|Dr)\.?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\b/g;

function personSpans(text: string): Span[] {
  const out: Span[] = [];
  for (const m of text.matchAll(TITLED)) {
    out.push({ start: m.index!, end: m.index! + m[0].length, type: "CLIENT", value: m[0] });
  }
  for (const m of text.matchAll(CAP_RUN)) {
    const words = [...m[0].matchAll(/[A-Z][a-z]+/g)].map(w => ({ w: w[0], i: w.index! }));
       let a = 0, b = words.length - 1;
    while (a <= b && STOP.has(words[a].w)) a++;
    while (b >= a && STOP.has(words[b].w)) b--;
    if (a > b || b - a + 1 < 2) continue; 
    const start = m.index! + words[a].i;
    const end = m.index! + words[b].i + words[b].w.length;
    out.push({ start, end, type: "CLIENT", value: text.slice(start, end) });
  }
  return out;
}

function resolve(spans: Span[]): Span[] {
  const byLen = [...spans].sort((a, b) => (b.end - b.start) - (a.end - a.start) || a.start - b.start);
  const kept: Span[] = [];
  for (const s of byLen) {
    if (!kept.some(k => s.start < k.end && k.start < s.end)) kept.push(s);
  }
  return kept.sort((a, b) => a.start - b.start);
}

export function detect(text: string): Span[] {
  let spans: Span[] = [];
  for (const { type, re } of SIMPLE) {
    for (const m of text.matchAll(re)) {
      spans.push({ start: m.index!, end: m.index! + m[0].length, type, value: m[0] });
    }
  }
  spans.push(...personSpans(text));
  spans = resolve(spans);

  const dollars: Span[] = [];
  for (const m of text.matchAll(DOLLAR)) {
    const s = m.index!, e = s + m[0].length;
    const before = Math.max(text.lastIndexOf(". ", s), text.lastIndexOf("\n", s)) + 1;
    const cands = [text.indexOf(". ", e), text.indexOf("\n", e)].filter(x => x !== -1);
    const after = cands.length ? Math.min(...cands) : text.length;
    const personNearby = spans.some(
      p => (p.type === "CLIENT" || p.type === "ACCOUNT") && p.start >= before && p.end <= after
    );
    if (personNearby) dollars.push({ start: s, end: e, type: "AMOUNT", value: m[0] });
  }
  return resolve([...spans, ...dollars]);
}

export function redactAll(text: string): string {
  let out = "", cur = 0;
  for (const s of detect(text)) {
    out += text.slice(cur, s.start) + `[REDACTED_${s.type}]`;
    cur = s.end;
  }
  return out + text.slice(cur);
}