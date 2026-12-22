// Tracking-reference scheme.
//
// Format:  <2-letter vendor prefix><7-char base36 body><1-char check>
// The body encodes the creation time in seconds since 2024-01-01, and the final
// character is a mod-36 checksum over the preceding characters. The same scheme is
// used on the client to render references.

const EPOCH = Date.UTC(2024, 0, 1) / 1000; // seconds
export const KNOWN_PREFIXES = ['PX', 'AZ', 'EB'];

function checkChar(raw: string): string {
  let sum = 0;
  for (const c of raw) sum += c.charCodeAt(0);
  return (sum % 36).toString(36).toUpperCase();
}

export function makeRef(prefix: string, date: Date = new Date()): string {
  const n = Math.floor(date.getTime() / 1000) - EPOCH;
  const body = n.toString(36).toUpperCase().padStart(7, '0');
  return prefix + body + checkChar(prefix + body);
}

export function isValidRef(ref: string): boolean {
  if (!/^[A-Z]{2}[0-9A-Z]{7}[0-9A-Z]$/.test(ref)) return false;
  const body = ref.slice(0, 9);
  return checkChar(body) === ref.slice(9, 10);
}

export function decodeCreatedAt(ref: string): Date | null {
  if (!isValidRef(ref)) return null;
  const n = parseInt(ref.slice(2, 9), 36);
  return new Date((EPOCH + n) * 1000);
}
