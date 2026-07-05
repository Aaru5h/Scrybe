from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from . import sessions
from .models import AskRequest, AskResponse, ResearchRequest, ResearchResponse, Source
from .services.answer import AnswerError, answer_question
from .services.retrieval import chunk_sources, embed_texts, retrieve
from .services.search import SearchError, search_web
from .services.synthesize import SynthesisError, synthesize

app = FastAPI(title="Scrybe")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/research", response_model=ResearchResponse)
def research(req: ResearchRequest):
    try:
        results, warnings = search_web(req.query)
    except SearchError as e:
        raise HTTPException(status_code=502, detail=str(e))

    if not results:
        raise HTTPException(
            status_code=404,
            detail="Search returned no usable sources for this query. Try rephrasing it.",
        )

    try:
        summary = synthesize(req.query, results, req.target_words())
    except SynthesisError as e:
        raise HTTPException(status_code=502, detail=str(e))

    session_id = sessions.create_session(req.query, results)
    return ResearchResponse(
        session_id=session_id,
        summary=summary,
        sources=[Source(title=r.title, url=r.url) for r in results],
        warnings=warnings,
    )


@app.post("/ask", response_model=AskResponse)
def ask(req: AskRequest):
    session = sessions.get_session(req.session_id)
    if session is None:
        raise HTTPException(
            status_code=404,
            detail="Session not found — it may have expired if the server restarted. "
            "Run a new research query.",
        )

    # Lazily chunk + embed on the first question for this session
    if session.embeddings is None:
        session.chunks = chunk_sources(session.results)
        if not session.chunks:
            raise HTTPException(status_code=422, detail="No source content available to search")
        session.embeddings = embed_texts([text for _, text in session.chunks])

    retrieved = retrieve(req.question, session.chunks, session.embeddings)

    try:
        answer, cited = answer_question(req.question, session.query, retrieved, session.results)
    except AnswerError as e:
        raise HTTPException(status_code=502, detail=str(e))

    return AskResponse(
        answer=answer,
        cited_sources=[
            Source(title=session.results[i].title, url=session.results[i].url) for i in cited
        ],
    )
