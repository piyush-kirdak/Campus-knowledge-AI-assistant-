from backend.embeddings.embedding_model import (
    load_embedding_model
)

from backend.vectorstore.chroma_store import (
    initialize_vector_store
)


def dense_search(
    vector_store,
    query: str,
    k: int = 3,
    metadata_filter: dict | None = None
):

    if not isinstance(query, str) or not query.strip():
        raise ValueError("Query must be a non-empty string")

    if k <= 0:
        raise ValueError("k must be greater than zero")

    results = vector_store.similarity_search(
        query,
        k=k,
        filter=metadata_filter
    )

    return results  
