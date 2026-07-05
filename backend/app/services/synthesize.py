"""LLM synthesis of search results into a cited summary."""

from openai import OpenAI

from ..config import LLM_API_KEY, LLM_BASE_URL, LLM_MODEL, MAX_CHARS_PER_SOURCE
from .search import SearchResult


class SynthesisError(Exception):
    pass


def _client() -> OpenAI:
    if not LLM_API_KEY:
        raise SynthesisError("LLM_API_KEY is not set")
    return OpenAI(api_key=LLM_API_KEY, base_url=LLM_BASE_URL)


def _build_sources_block(results: list[SearchResult]) -> str:
    parts = []
    for i, r in enumerate(results, start=1):
        content = r.content[:MAX_CHARS_PER_SOURCE]
        parts.append(f"[Source {i}] {r.title}\nURL: {r.url}\n{content}")
    return "\n\n---\n\n".join(parts)


SYSTEM_PROMPT = """You are a research assistant. You will be given a research query and \
a set of numbered web sources. Write a summary of the topic grounded ONLY in the provided sources.

Rules:
- Every factual claim must carry an inline citation marker like [1] or [2][3], where the \
number matches the source it came from.
- Do not invent facts not present in the sources. If sources conflict, note it.
- Aim for approximately {words} words.
{structure}
- Output only the summary text (markdown allowed). No preamble, no source list at the end \
(the app renders sources separately)."""


def synthesize(query: str, results: list[SearchResult], target_words: int) -> str:
    if not results:
        raise SynthesisError("No sources to synthesize from")

    structure = (
        "- Organize the report into markdown sections with ## headings."
        if target_words >= 1000
        else "- Write flowing prose; use short paragraphs."
    )
    system = SYSTEM_PROMPT.format(words=target_words, structure=structure)
    user = f"Research query: {query}\n\nSources:\n\n{_build_sources_block(results)}"

    try:
        resp = _client().chat.completions.create(
            model=LLM_MODEL,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            temperature=0.3,
            max_tokens=min(4096, int(target_words * 2.5)),
        )
    except Exception as e:
        raise SynthesisError(f"LLM synthesis failed: {e}") from e

    text = (resp.choices[0].message.content or "").strip()
    if not text:
        raise SynthesisError("LLM returned an empty summary")
    return text
