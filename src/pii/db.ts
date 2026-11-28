import Database from "better-sqlite3";

const db = new Database(process.env.DB_PATH ?? "masker.db");
db.exec(`CREATE TABLE IF NOT EXISTS mappings(
  document_id TEXT NOT NULL,
  token TEXT NOT NULL,
  value TEXT NOT NULL,
  PRIMARY KEY (document_id, token)
)`);

export function getMapping(documentId: string): Record<string, string> {
  const rows = db
    .prepare("SELECT token, value FROM mappings WHERE document_id = ?")
    .all(documentId) as { token: string; value: string }[];
  return Object.fromEntries(rows.map(r => [r.token, r.value]));
}

export function saveToken(documentId: string, token: string, value: string) {
  db.prepare("INSERT OR REPLACE INTO mappings(document_id, token, value) VALUES (?,?,?)")
    .run(documentId, token, value);
}