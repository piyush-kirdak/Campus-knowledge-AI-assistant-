from fastapi import APIRouter, HTTPException, Request

from backend.api.schemas import (
    QuestionRequest,
    AnswerResponse
)

from backend.app import ask_question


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

        return AnswerResponse(**result)

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Failed to generate an answer."
        ) from error