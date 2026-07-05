# Scrybe

Enter a topic → it searches the web (Tavily), reads the full source pages, writes a summary at your chosen length with inline citations, and then answers follow-up questions grounded only in those sources.

## Stack

- **Backend**: Python / FastAPI — Tavily search, Groq LLM (swappable via env), fastembed local embeddings + numpy cosine retrieval
- **Frontend**: Next.js (App Router) / TypeScript / Tailwind
- **No database** — sessions live in backend memory and are lost on restart (by design for this version)

## Setup

### 1. API keys (both free)

| Key | Where to get it |
|---|---|
| `TAVILY_API_KEY` | https://app.tavily.com (free tier: 1000 searches/mo) |
| `LLM_API_KEY` | https://console.groq.com/keys (free tier) |

```bash
cp backend/.env.example backend/.env
# then fill in the two keys
```

The LLM provider is swappable: point `LLM_BASE_URL` / `LLM_MODEL` at any OpenAI-compatible API (OpenAI, Anthropic via a proxy, local Ollama, etc.). Default is Groq `llama-3.3-70b-versatile`. If you hit free-tier rate limits (429s), lower `MAX_CHARS_PER_SOURCE` in `.env`.

### 2a. Run with Docker (recommended)

```bash
docker compose up --build
```

Frontend: http://localhost:3000 · Backend: http://localhost:8000

### 2b. Run locally without Docker

```bash
# backend
cd backend
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --port 8000 --reload

# frontend (separate terminal)
cd frontend
npm install
npm run dev
```

> First follow-up question downloads a small (~130MB) embedding model; subsequent questions are fast. In Docker the model is cached in a named volume.

## How the citation / retrieval flow works

**Research (`POST /research`)**
1. Tavily search with `include_raw_content=true` returns the top pages *with full text*, not just snippets. Pages with no extractable text fall back to the search snippet (surfaced as a warning in the UI) or are skipped.
2. One LLM call reads all source content (capped per source to fit context/rate limits) and writes a summary at the requested length. The prompt requires every claim to carry an inline marker like `[2]` whose number matches the source list. The frontend rewrites those markers into clickable links.
3. The sources and their raw text are stored in an in-memory session keyed by the returned `session_id`.

**Follow-up Q&A (`POST /ask`)**
1. On the first question of a session, source text is split into ~1200-char overlapping chunks and embedded locally with fastembed (`bge-small-en-v1.5` — no API key needed).
2. The question is embedded, the top 5 chunks by cosine similarity are retrieved, and the LLM answers *only* from those excerpts, again with `[n]` markers.
3. The response includes `cited_sources` — the subset of sources whose markers actually appear in the answer.

Restarting the backend clears all sessions; the UI will tell you to run a new research query.
