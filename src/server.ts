import express from "express";
import { randomUUID } from "node:crypto";
import { mask } from "./pii/masker";
import { getMapping } from "./pii/db";
import { maskedLlmClient } from "./pii/maskedLlmClient";
import { getPayloads } from "./dev/payloadLog";
import { safeLog } from "./pii/safeLog";

const app = express();
app.use(express.json({ limit: "2mb" }));
app.use(express.static("ui"));

const maskedDocs = new Map<string, string>(); 

app.post("/documents", async (req, res) => {
  const text = String(req.body.text ?? "");
  const id = randomUUID();
  maskedDocs.set(id, mask(id, text));

  let llm: unknown = null;
  try {
    llm = await maskedLlmClient.complete(id, text, "Summarize this document.");
  } catch (e) {
    safeLog("LLM call failed", String(e));
  }
  res.json({ id, masked: maskedDocs.get(id), llm });
});

app.get("/documents/:id/masked", (req, res) => {
  res.json({ masked: maskedDocs.get(req.params.id) ?? null });
});

app.get("/documents/:id/mapping", (req, res) => {
  res.json(getMapping(req.params.id));
});

if (process.env.NODE_ENV !== "production") {
  app.get("/dev/payloads", (_req, res) => res.json(getPayloads()));
}

app.listen(3000, () => console.log("App running on http://localhost:3000"));