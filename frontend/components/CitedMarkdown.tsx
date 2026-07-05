"use client";

import ReactMarkdown from "react-markdown";
import type { Source } from "@/lib/api";

/**
 * Renders markdown text in which inline citation markers like [1] or [2][3]
 * become clickable links to the corresponding source URL.
 */
export default function CitedMarkdown({
  text,
  sources,
}: {
  text: string;
  sources: Source[];
}) {
  // Rewrite [n] → markdown link [\[n\]](url) before parsing, so markers
  // render as links. Out-of-range numbers are left untouched.
  const linked = text.replace(/\[(\d+)\]/g, (match, n) => {
    const idx = Number(n) - 1;
    const src = sources[idx];
    return src ? `[\\[${n}\\]](${src.url})` : match;
  });

  return (
    <div className="prose-sm space-y-3 leading-7 text-zinc-800 dark:text-zinc-200">
      <ReactMarkdown
        components={{
          h2: (props) => (
            <h2 className="mt-6 text-lg font-semibold text-zinc-900 dark:text-zinc-100" {...props} />
          ),
          h3: (props) => (
            <h3 className="mt-4 text-base font-semibold text-zinc-900 dark:text-zinc-100" {...props} />
          ),
          ul: (props) => <ul className="list-disc space-y-1 pl-5" {...props} />,
          ol: (props) => <ol className="list-decimal space-y-1 pl-5" {...props} />,
          a: (props) => (
            <a
              {...props}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded px-0.5 align-super text-xs font-medium text-blue-600 no-underline hover:underline dark:text-blue-400"
            />
          ),
        }}
      >
        {linked}
      </ReactMarkdown>
    </div>
  );
}
