# Scrybe Backend

This is the FastAPI backend service for the **Scrybe** application. It handles web searching (via Tavily), full page text synthesis, local chunking, embedding generation (using fastembed), and retrieval-augmented generation (RAG) to answer follow-up questions.

## Features

- **Web Search & Scraping**: Uses Tavily Search API with full raw-content extraction.
- **Ephemeral Memory Sessions**: In-memory session tracking for active research queries.
- **Local Vectors**: Zero-overhead local embedding generation with BAAI/bge-small-en-v1.5 and fast dot-product similarity search using NumPy.
- **Hallucination-free Q&A**: Constraints on LLM prompts to ensure follow-up answers are grounded strictly in the source material.

## Setup & Running Locally

### 1. Requirements

- Python 3.10+
- A Tavily API Key ([https://tavily.com](https://tavily.com))
- An OpenAI-compatible API Key (e.g., Groq API Key from [https://console.groq.com](https://console.groq.com))

### 2. Environment Variables

Copy `.env.example` to `.env` and fill in the required keys:

```bash
cp .env.example .env
```

### 3. Installation & Run

Set up a virtual environment, install the dependencies, and start the hot-reloading development server:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --port 8000 --reload
```

The server will start at [http://localhost:8000](http://localhost:8000). You can access the interactive Swagger API documentation at [http://localhost:8000/docs](http://localhost:8000/docs).

## Architecture & Code Structure

- **`app/main.py`**: FastAPI app setup and endpoints (`/research`, `/ask`, `/health`).
- **`app/sessions.py`**: Ephemeral memory session store.
- **`app/services/search.py`**: Tavily search client helper with snippet fallbacks.
- **`app/services/synthesize.py`**: Initial report synthesis using the OpenAI/Groq API.
- **`app/services/retrieval.py`**: Text chunking, local ONNX fastembed generation, and dot-product vector search.
- **`app/services/answer.py`**: Contextual LLM Q&A generation from vector search results.
