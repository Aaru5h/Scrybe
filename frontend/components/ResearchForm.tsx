"use client";

import { useState } from "react";
import type { LengthPreset } from "@/lib/api";

const PRESETS: { value: LengthPreset; label: string; hint: string }[] = [
  { value: "quick", label: "Quick take", hint: "~100 words" },
  { value: "standard", label: "Standard", hint: "~500 words" },
  { value: "full", label: "Full report", hint: "~2000 words" },
];

export interface LengthChoice {
  length: LengthPreset;
  customWords?: number;
}

export default function ResearchForm({
  onSubmit,
  disabled,
}: {
  onSubmit: (query: string, choice: LengthChoice) => void;
  disabled: boolean;
}) {
  const [query, setQuery] = useState("");
  const [preset, setPreset] = useState<LengthPreset | "custom">("standard");
  const [customWords, setCustomWords] = useState(300);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q || disabled) return;
    onSubmit(
      q,
      preset === "custom"
        ? { length: "standard", customWords }
        : { length: preset }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="What do you want to research?"
        disabled={disabled}
        className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      />

      <div className="flex flex-wrap items-center gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.value}
            type="button"
            disabled={disabled}
            onClick={() => setPreset(p.value)}
            className={`rounded-full border px-4 py-1.5 text-sm transition-colors disabled:opacity-50 ${
              preset === p.value
                ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                : "border-zinc-300 text-zinc-600 hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-400"
            }`}
            title={p.hint}
          >
            {p.label}
          </button>
        ))}
        <button
          type="button"
          disabled={disabled}
          onClick={() => setPreset("custom")}
          className={`rounded-full border px-4 py-1.5 text-sm transition-colors disabled:opacity-50 ${
            preset === "custom"
              ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
              : "border-zinc-300 text-zinc-600 hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-400"
          }`}
        >
          Custom
        </button>
        {preset === "custom" && (
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
            <input
              type="number"
              min={25}
              max={10000}
              value={customWords}
              disabled={disabled}
              onChange={(e) => setCustomWords(Number(e.target.value))}
              className="w-24 rounded-md border border-zinc-300 bg-white px-2 py-1 text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
            words
          </label>
        )}
      </div>

      <button
        type="submit"
        disabled={disabled || !query.trim()}
        className="self-start rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        {disabled ? "Researching…" : "Research"}
      </button>
    </form>
  );
}
