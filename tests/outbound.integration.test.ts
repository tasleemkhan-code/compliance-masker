import { describe, it, expect, beforeAll, afterAll } from "vitest";
import http from "node:http";
import { readFileSync } from "node:fs";
import { maskedLlmClient } from "../src/pii/maskedLlmClient";

const captured: Buffer[] = [];
let server: http.Server;

beforeAll(async () => {
  server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", c => chunks.push(c));
    req.on("end", () => {
      captured.push(Buffer.concat(chunks));
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ ok: true }));
    });
  });
  await new Promise<void>(r => server.listen(0, r));
  const { port } = server.address() as { port: number };
  process.env.LLM_BASE_URL = `http://localhost:${port}`;
});

afterAll(() => {
  server.close();
});

const SECRETS = [
  "Jane Smith", "987-65-4321", "AC-99120", "jane.smith@example.com",
  "555) 123-4567", "221 Baker Street", "50,000",
];

describe("outbound request bytes contain zero raw PII", () => {
  const doc = readFileSync("fixtures/investment_agreement.txt", "utf8");

  it("complete()", async () => {
    await maskedLlmClient.complete("int-1", doc, "Check compliance.");
    const wire = captured.at(-1)!.toString("utf8");
    for (const s of SECRETS) expect(wire).not.toContain(s);
    expect(wire).toContain("[CLIENT_1]");
    expect(wire).toContain("[SSN_1]");
  });

  it("embed()", async () => {
    await maskedLlmClient.embed("int-2", doc);
    const wire = captured.at(-1)!.toString("utf8");
    for (const s of SECRETS) expect(wire).not.toContain(s);
  });
});