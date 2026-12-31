from backend.generation.context_builder import build_context
from backend.generation.llm import generate_answer
# for testing
from backend.generation.llm import load_llm
from backend.retrieval.dense_retriever import dense_search
from backend.retrieval.bm25_retriever import bm25_search
from backend.retrieval.hybrid_retriever import reciprocal_rank_fusion


def generate_rag_response(
    llm,
    retrieved_chunks: list[dict],
    query: str
) -> dict:

    if not query or not query.strip():
        raise ValueError("Query cannot be empty")

    # Step 1: Build context
    context = build_context(retrieved_chunks)

    # Step 2: Generate answer
    answer = generate_answer(
        llm=llm,
        query=query,
        context=context
    )

    # Step 3: Collect source information
    sources = []

    seen_sources = set()

    for chunk in retrieved_chunks:
        metadata = chunk["metadata"]

        source = metadata.get("source", "Unknown")
        page = metadata.get("page_number", "Unknown")

        source_info = (source, page)

        if source_info not in seen_sources:
            seen_sources.add(source_info)

            sources.append({
                "document": source,
                "page": page
            })

    return {
        "query": query,
        "answer": answer,
        "sources": sources
    }
def run_hybrid_rag(
    llm,
    vector_store,
    bm25,
    chunks: list[dict],
    query: str,
    k: int = 3
) -> dict:

    if not query or not query.strip():
        raise ValueError("Query cannot be empty")

    # Step 1: Dense retrieval
    dense_results = dense_search(
        vector_store=vector_store,
        query=query,
        k=k
    )

    # Step 2: BM25 retrieval
    bm25_results = bm25_search(
        bm25=bm25,
        chunks=chunks,
        query=query,
        k=k
    )

    # Step 3: Combine rankings using RRF
    hybrid_results = reciprocal_rank_fusion(
        dense_results=dense_results,
        bm25_results=bm25_results
    )

    # Step 4: Select top results
    top_chunks = hybrid_results[:k]

    # Step 5: Generate final response
    result = generate_rag_response(
        llm=llm,
        retrieved_chunks=top_chunks,
        query=query
    )

    return result
llm = load_llm()

retrieved_chunks = [
    {
        "text": "Students must maintain at least 75% attendance.",
        "metadata": {
            "source": "student_handbook.pdf",
            "page_number": 5
        }
    }
]

result = generate_rag_response(
    llm=llm,
    retrieved_chunks=retrieved_chunks,
    query="What is the minimum attendance requirement?"
)

print("\n===== RAG RESPONSE =====")
print(result)