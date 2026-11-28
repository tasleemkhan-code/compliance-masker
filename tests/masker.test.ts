import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mask, rehydrate, assertNoLeak } from "../src/pii/masker";
import { redactAll } from "../src/pii/detector";

const agreement = readFileSync("fixtures/investment_agreement.txt", "utf8");
const clean = readFileSync("fixtures/clean_newsletter.txt", "utf8");

const SECRETS = [
  "Jane Smith", "987-65-4321", "AC-99120", "jane.smith@example.com",
  "(555) 123-4567", "221 Baker Street", "$50,000",
];

describe("positive: PII masked", () => {
  const out = mask("doc-a", agreement);
  for (const s of SECRETS) {
    it(`masks ${s}`, () => expect(out).not.toContain(s));
  }
  it("same person gets same token", () => {
    expect(out.match(/\[CLIENT_1\]/g)?.length).toBeGreaterThanOrEqual(3);
  });
});

describe("negative: non-PII survives", () => {
  it("keeps S&P 500, Federal Reserve, Wall Street, 401(k)", () => {
    const out = mask("doc-b", clean);
    for (const k of ["S&P 500", "Federal Reserve", "Wall Street", "401(k)"]) {
      expect(out).toContain(k);
    }
  });
  it("keeps the 18% return (not PII)", () => {
    expect(mask("doc-c", agreement)).toContain("18% annual return");
  });
  it("does not mask dollar amounts without a person", () => {
    expect(mask("doc-d", "The fund raised $5 million.")).toContain("$5 million");
  });
});

describe("rehydrate + safety", () => {
  it("round-trips", () => {
    const m = mask("doc-e", agreement);
    expect(rehydrate("doc-e", m)).toBe(agreement);
  });
  it("assertNoLeak blocks raw PII", () => {
    mask("doc-f", agreement);
    expect(() => assertNoLeak("doc-f", "hello Jane Smith")).toThrow();
  });
  it("log redaction removes PII", () => {
    const r = redactAll("Client Jane Smith SSN 987-65-4321");
    expect(r).not.toContain("Jane Smith");
    expect(r).not.toContain("987-65-4321");
  });
});