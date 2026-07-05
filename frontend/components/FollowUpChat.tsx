"use client";

import { useState } from "react";
import CitedMarkdown from "@/components/CitedMarkdown";
import { ask, type Source } from "@/lib/api";

interface ChatEntry {
  question: string;
  answer?: string;
  citedSources?: Source[];
  error?: string;
}

export default function FollowUpChat({
  sessionId,
  sources,
}: {
  sessionId: string;
  sources: Source[];
}) {
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    const q = question.trim();
    if (!q || asking) return;
    setQuestion("");
    setAsking(true);
    setEntries((prev) => [...prev, { question: q }]);
    try {
      const res = await ask(sessionId, q);
      setEntries((prev) =>
        prev.map((entry, i) =>
          i === prev.length - 1
            ? { ...entry, answer: res.answer, citedSources: res.cited_sources }
            : entry
        )
      );
    } catch (err) {
      setEntries((prev) =>
        prev.map((entry, i) =>
          i === prev.length - 1
            ? {
                ...entry,
                error:
                  err instanceof Error ? err.message : "Something went wrong",
              }
            : entry
        )
      );
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className="mt-8 border-t border-zinc-200 pt-6 dark:border-zinc-800">
      <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-zinc-500">
        Follow-up questions
      </h2>
      <p className="mb-4 text-xs text-zinc-500">
        Answers come only from the sources above.
      </p>

      <div className="space-y-6">
        {entries.map((entry, i) => (
          <div key={i}>
            <p className="mb-2 font-medium text-zinc-900 dark:text-zinc-100">
              {entry.question}
            </p>
            {entry.answer && (
              <>
                <CitedMarkdown text={entry.answer} sources={sources} />
                {entry.citedSources && entry.citedSources.length > 0 && (
                  <p className="mt-2 text-xs text-zinc-500">
                    Cited:{" "}
                    {entry.citedSources.map((s, j) => (
                      <span key={s.url}>
                        {j > 0 && ", "}
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline dark:text-blue-400"
                        >
                          {s.title}
                        </a>
                      </span>
                    ))}
                  </p>
                )}
              </>
            )}
            {entry.error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                {entry.error}
              </p>
            )}
            {!entry.answer && !entry.error && (
              <div className="flex items-center gap-2 text-sm text-zinc-500">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600 dark:border-zinc-700 dark:border-t-zinc-300" />
                Thinking…
              </div>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleAsk} className={entries.length > 0 ? "mt-6" : ""}>
        <div className="flex gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a follow-up question…"
            disabled={asking}
            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
          <button
            type="submit"
            disabled={asking || !question.trim()}
            className="shrink-0 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Ask
          </button>
        </div>
      </form>
    </div>
  );
}
