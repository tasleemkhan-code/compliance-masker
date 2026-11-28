import http from "node:http";

http
  .createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", c => chunks.push(c));
    req.on("end", () => {
      console.log("FAKE LLM RECEIVED:", Buffer.concat(chunks).toString());
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ ok: true, note: "fake llm reply" }));
    });
  })
  .listen(4010, () => console.log("Fake LLM running on http://localhost:4010"));