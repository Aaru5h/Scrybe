import type { Source } from "@/lib/api";

export default function SourceList({ sources }: { sources: Source[] }) {
  return (
    <div className="mt-8 border-t border-zinc-200 pt-6 dark:border-zinc-800">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
        Sources
      </h2>
      <ol className="space-y-2">
        {sources.map((s, i) => (
          <li key={s.url} className="flex gap-2 text-sm">
            <span className="shrink-0 font-medium text-zinc-500">[{i + 1}]</span>
            <div className="min-w-0">
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
              >
                {s.title}
              </a>
              <p className="truncate text-xs text-zinc-500">{s.url}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
