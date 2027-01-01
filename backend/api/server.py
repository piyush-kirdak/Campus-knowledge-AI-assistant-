from contextlib import asynccontextmanager

from fastapi import FastAPI

from backend.app import initialize_application
from backend.api.routes import router


@asynccontextmanager
async def lifespan(app: FastAPI):

    print("Starting Campus Knowledge AI...")

    app.state.rag_app = initialize_application()

    print("RAG application is ready!")

    yield

    print("Shutting down Campus Knowledge AI...")

    app.state.rag_app = None


app = FastAPI(
    title="Campus Knowledge AI",
    description="RAG-powered Campus Knowledge Assistant",
    version="1.0.0",
    lifespan=lifespan
)

app.include_router(router)