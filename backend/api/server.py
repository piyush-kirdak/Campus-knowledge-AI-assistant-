import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Load environment variables from .env before reading auth/CORS settings
load_dotenv()

from backend.api.routes import router  # noqa: E402
from backend.app import initialize_application  # noqa: E402
from backend.auth.routes import router as auth_router  # noqa: E402
from backend.database.connection import init_db  # noqa: E402


def _get_allowed_origins() -> list[str]:
    frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000").strip()
    origins = [
        origin.strip().rstrip("/")
        for origin in frontend_url.split(",")
        if origin.strip()
    ]
    return origins or ["http://localhost:3000"]


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Initializing authentication database...")
    init_db()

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
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "Accept"],
)

app.include_router(router)
app.include_router(auth_router)
