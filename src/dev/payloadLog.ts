const payloads: { time: string; path: string; body: string }[] = [];

export function recordPayload(path: string, body: string) {
  payloads.push({ time: new Date().toISOString(), path, body });
  if (payloads.length > 20) payloads.shift();
}

export const getPayloads = () => payloads;