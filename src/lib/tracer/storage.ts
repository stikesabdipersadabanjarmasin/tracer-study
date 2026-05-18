// Local persistence using localStorage. SSR-safe.
const KEY = "tracer_submissions_v1";

export interface Submission {
  id: string;
  submittedAt: string;
  data: Record<string, unknown>;
}

function safeStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function listSubmissions(): Submission[] {
  const s = safeStorage();
  if (!s) return [];
  try {
    const raw = s.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Submission[];
  } catch {
    return [];
  }
}

export function addSubmission(data: Record<string, unknown>): Submission {
  const s = safeStorage();
  const sub: Submission = {
    id: crypto.randomUUID(),
    submittedAt: new Date().toISOString(),
    data,
  };
  const all = listSubmissions();
  all.push(sub);
  s?.setItem(KEY, JSON.stringify(all));
  return sub;
}

export function deleteSubmission(id: string) {
  const s = safeStorage();
  if (!s) return;
  const all = listSubmissions().filter((x) => x.id !== id);
  s.setItem(KEY, JSON.stringify(all));
}

export function clearSubmissions() {
  safeStorage()?.removeItem(KEY);
}
