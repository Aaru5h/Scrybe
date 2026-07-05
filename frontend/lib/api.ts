const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type LengthPreset = "quick" | "standard" | "full";

export interface Source {
  title: string;
  url: string;
}

export interface ResearchResponse {
  session_id: string;
  summary: string;
  sources: Source[];
  warnings: string[];
}

export interface AskResponse {
  answer: string;
  cited_sources: Source[];
}

async function post<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Could not reach the research backend. Is it running?");
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(
      typeof data?.detail === "string"
        ? data.detail
        : `Request failed (${res.status})`
    );
  }
  return res.json();
}

export function research(
  query: string,
  length: LengthPreset,
  customWords?: number
): Promise<ResearchResponse> {
  return post("/research", {
    query,
    length,
    custom_words: customWords ?? null,
  });
}

export function ask(
  sessionId: string,
  question: string
): Promise<AskResponse> {
  return post("/ask", { session_id: sessionId, question });
}
