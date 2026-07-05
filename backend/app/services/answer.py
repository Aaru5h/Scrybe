"""Answer follow-up questions from retrieved chunks, with citations."""

import re

from openai import OpenAI

from ..config import LLM_API_KEY, LLM_BASE_URL, LLM_MODEL
from .search import SearchResult


class AnswerError(Exception):
    pass


SYSTEM_PROMPT = """You are a research assistant answering a follow-up question about a topic \
the user just researched. Answer ONLY from the provided source excerpts.

Rules:
- Cite every claim with inline markers like [1] or [2][3], matching the excerpt's source number.
- If the excerpts don't contain the answer, say so plainly — do not guess or use outside knowledge.
- Be concise and direct. Markdown allowed."""


def answer_question(
    question: str,
    topic: str,
    retrieved: list[tuple[int, str, float]],
    sources: list[SearchResult],
) -> tuple[str, list[int]]:
    """Returns (answer_text, cited_source_indices) — indices are 0-based."""
    if not LLM_API_KEY:
        raise AnswerError("LLM_API_KEY is not set")

    excerpts = "\n\n---\n\n".join(
        f"[Source {src_idx + 1}] {sources[src_idx].title}\n{text}"
        for src_idx, text, _ in retrieved
    )
    user = (
        f"Research topic: {topic}\n\nSource excerpts:\n\n{excerpts}\n\n"
        f"Question: {question}"
    )

    client = OpenAI(api_key=LLM_API_KEY, base_url=LLM_BASE_URL)
    try:
        resp = client.chat.completions.create(
            model=LLM_MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user},
            ],
            temperature=0.2,
            max_tokens=1024,
        )
    except Exception as e:
        raise AnswerError(f"LLM answer failed: {e}") from e

    text = (resp.choices[0].message.content or "").strip()
    if not text:
        raise AnswerError("LLM returned an empty answer")

    # Which sources did the answer actually cite?
    cited = sorted(
        {
            int(n) - 1
            for n in re.findall(r"\[(\d+)\]", text)
            if 0 < int(n) <= len(sources)
        }
    )
    return text, cited
