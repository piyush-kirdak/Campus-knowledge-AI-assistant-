from fastapi import APIRouter, HTTPException, Request

from backend.api.schemas import (
    QuestionRequest,
    AnswerResponse
)

from backend.app import ask_question

import logging

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/health")
def health_check(request: Request):

    rag_app = getattr(
        request.app.state,
        "rag_app",
        None
    )

    initialized = rag_app is not None

    return {
        "status": "ok" if initialized else "starting",
        "rag_initialized": initialized
    }

@router.post("/ask", response_model=AnswerResponse)
def ask(
    request: Request,
    payload: QuestionRequest
):
    rag_app = getattr(
        request.app.state,
        "rag_app",
        None
    )

    if rag_app is None:
        raise HTTPException(
            status_code=503,
            detail="RAG engine is not initialized."
        )

    try:
        result = ask_question(
            app=rag_app,
            query=payload.question
        )

        return AnswerResponse(
            question=payload.question,
            answer=result["answer"],
            sources=result["sources"]
        )

    except Exception as exc:
        logger.exception(
            "Error while processing student question"
        )

        raise HTTPException(
            status_code=500,
            detail="Failed to generate an answer."
        ) from exc