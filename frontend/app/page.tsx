"use client";

import { useState } from "react";
import CitedMarkdown from "@/components/CitedMarkdown";
import FollowUpChat from "@/components/FollowUpChat";
import ResearchForm, { type LengthChoice } from "@/components/ResearchForm";
import SourceList from "@/components/SourceList";
import { research, type ResearchResponse } from "@/lib/api";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResearchResponse | null>(null);
  const [lastQuery, setLastQuery] = useState("");

  async function handleResearch(query: string, choice: LengthChoice) {
    setLoading(true);
    setError(null);
    setResult(null);
    setLastQuery(query);
    try {
      setResult(await research(query, choice.length, choice.customWords));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-1 justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="w-full max-w-3xl px-6 py-16">
        <h1 className="mb-1 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Scrybe
        </h1>
        <p className="mb-8 text-sm text-zinc-500">
          Enter a topic — it searches the web, reads the sources, and writes a
          cited summary you can ask questions about.
        </p>

        <ResearchForm onSubmit={handleResearch} disabled={loading} />

        {loading && (
          <div className="mt-10 flex items-center gap-3 text-sm text-zinc-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600 dark:border-zinc-700 dark:border-t-zinc-300" />
            Searching the web and reading sources… this can take up to a minute.
          </div>
        )}

        {error && (
          <div className="mt-10 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        {result && (
          <section className="mt-10">
            <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {lastQuery}
            </h2>

            {result.warnings.length > 0 && (
              <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
                {result.warnings.map((w) => (
                  <p key={w}>{w}</p>
                ))}
              </div>
            )}

            <CitedMarkdown text={result.summary} sources={result.sources} />
            <SourceList sources={result.sources} />
            <FollowUpChat
              key={result.session_id}
              sessionId={result.session_id}
              sources={result.sources}
            />
          </section>
        )}
      </main>
    </div>
  );
}
