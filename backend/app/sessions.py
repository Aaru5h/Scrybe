"""In-memory session store. Lost on restart — fine for this version."""

import uuid
from dataclasses import dataclass, field

import numpy as np

from .services.search import SearchResult


@dataclass
class Session:
    query: str
    results: list[SearchResult]
    # Populated lazily on first /ask (Phase 2)
    chunks: list[tuple[int, str]] = field(default_factory=list)  # (source_index, text)
    embeddings: np.ndarray | None = None


_sessions: dict[str, Session] = {}


def create_session(query: str, results: list[SearchResult]) -> str:
    session_id = uuid.uuid4().hex
    _sessions[session_id] = Session(query=query, results=results)
    return session_id


def get_session(session_id: str) -> Session | None:
    return _sessions.get(session_id)
