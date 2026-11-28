import { redactAll } from "./detector";

export function safeLog(...args: unknown[]) {
  const line = args.map(a => (typeof a === "string" ? a : JSON.stringify(a))).join(" ");
  console.log(redactAll(line));
}