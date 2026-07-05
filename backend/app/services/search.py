"""Tavily web search with full page content."""

from dataclasses import dataclass

from tavily import TavilyClient

from ..config import MAX_SOURCES, TAVILY_API_KEY


@dataclass
class SearchResult:
    title: str
    url: str
    content: str  # full raw page text when available, else the snippet
    has_raw: bool


class SearchError(Exception):
    pass


def search_web(query: str) -> tuple[list[SearchResult], list[str]]:
    """Search Tavily. Returns (results, warnings).

    Results without extractable raw content fall back to the search snippet
    and produce a warning instead of failing the whole request.
    """
    if not TAVILY_API_KEY:
        raise SearchError("TAVILY_API_KEY is not set")

    client = TavilyClient(api_key=TAVILY_API_KEY)
    try:
        resp = client.search(
            query=query,
            max_results=MAX_SOURCES,
            include_raw_content=True,
            search_depth="advanced",
        )
    except Exception as e:
        raise SearchError(f"Web search failed: {e}") from e

    results: list[SearchResult] = []
    warnings: list[str] = []

    for item in resp.get("results", []):
        raw = (item.get("raw_content") or "").strip()
        snippet = (item.get("content") or "").strip()
        title = item.get("title") or item.get("url", "Untitled")
        url = item.get("url", "")
        if not raw and not snippet:
            warnings.append(f"Skipped '{title}' — no readable content")
            continue
        if not raw:
            warnings.append(f"'{title}' — full text unavailable, using search snippet only")
        results.append(
            SearchResult(title=title, url=url, content=raw or snippet, has_raw=bool(raw))
        )

    return results, warnings
