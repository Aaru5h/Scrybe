"""Chunking, local embeddings (fastembed), and cosine-similarity retrieval."""

import numpy as np
from fastembed import TextEmbedding

from .search import SearchResult

CHUNK_SIZE = 1200  # characters
CHUNK_OVERLAP = 200
TOP_K = 5

_model: TextEmbedding | None = None


def _get_model() -> TextEmbedding:
    global _model
    if _model is None:
        # Small, fast ONNX model (~130MB, downloaded on first use)
        _model = TextEmbedding(model_name="BAAI/bge-small-en-v1.5")
    return _model


def chunk_sources(results: list[SearchResult]) -> list[tuple[int, str]]:
    """Split each source's content into overlapping chunks.

    Returns list of (source_index, chunk_text); source_index is 0-based.
    """
    chunks: list[tuple[int, str]] = []
    for idx, r in enumerate(results):
        text = r.content
        start = 0
        while start < len(text):
            chunk = text[start : start + CHUNK_SIZE].strip()
            if chunk:
                chunks.append((idx, chunk))
            start += CHUNK_SIZE - CHUNK_OVERLAP
    return chunks


def embed_texts(texts: list[str]) -> np.ndarray:
    """Embed texts into a (n, dim) L2-normalized array."""
    vectors = np.array(list(_get_model().embed(texts)), dtype=np.float32)
    norms = np.linalg.norm(vectors, axis=1, keepdims=True)
    return vectors / np.clip(norms, 1e-10, None)


def retrieve(
    question: str,
    chunks: list[tuple[int, str]],
    embeddings: np.ndarray,
    top_k: int = TOP_K,
) -> list[tuple[int, str, float]]:
    """Return top_k (source_index, chunk_text, score) by cosine similarity."""
    q = embed_texts([question])[0]
    scores = embeddings @ q  # normalized → dot product == cosine similarity
    top = np.argsort(scores)[::-1][:top_k]
    return [(chunks[i][0], chunks[i][1], float(scores[i])) for i in top]
