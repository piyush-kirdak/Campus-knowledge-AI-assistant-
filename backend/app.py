from backend.embeddings.embedding_model import load_embedding_model
from backend.vectorstore.chroma_store import (
    initialize_vector_store,
    load_chunks_from_vector_store
)
from backend.retrieval.bm25_retriever import build_bm25_index
from backend.generation.llm import load_llm
from backend.retrieval.query_pipeline import run_hybrid_rag

def initialize_application():

    print("Initializing Campus Knowledge AI...")

    # Step 1: Load embedding model
    embedding_model = load_embedding_model()

    # Step 2: Connect to existing ChromaDB
    vector_store = initialize_vector_store(
        embedding_model
    )

    # Step 3: Load stored chunks
    chunks = load_chunks_from_vector_store(
        vector_store
    )

    if not chunks:
        raise ValueError(
            "ChromaDB is empty. Run ingestion first."
        )

    # Step 4: Build BM25 index
    bm25 = build_bm25_index(chunks)

    # Step 5: Load Qwen LLM
    llm = load_llm()

    print("Application initialized successfully!")

    return {
        "vector_store": vector_store,
        "chunks": chunks,
        "bm25": bm25,
        "llm": llm
    }

def ask_question(app, query: str) -> dict:

    result = run_hybrid_rag(
        llm=app["llm"],
        vector_store=app["vector_store"],
        bm25=app["bm25"],
        chunks=app["chunks"],
        query=query,
        k=3
    )

    return result 