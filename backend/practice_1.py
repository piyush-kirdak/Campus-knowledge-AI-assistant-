from backend.main import run_ingestion_pipeline

from backend.retrieval.bm25_retriever import (
    build_bm25_index,
    bm25_search
)


# Step 1: Get chunks from ingestion pipeline
vector_store = run_ingestion_pipeline()

stored_data = vector_store.get(
    include=["documents", "metadatas"]
)

chunks = []

for text, metadata in zip(
    stored_data["documents"],
    stored_data["metadatas"]
):
    chunks.append({
        "text": text,
        "metadata": metadata
    })
# Step 2: Build BM25 index
bm25 = build_bm25_index(chunks)

print("\nBM25 index created successfully!")

# Step 3: Search query
query = "What is the minimum attendance requirement?"

results = bm25_search(
    bm25=bm25,
    chunks=chunks,
    query=query,
    k=3
)

# Step 4: Display results
print("\n===== BM25 SEARCH RESULTS =====")

for index, result in enumerate(results, start=1):

    print(f"\n----- RESULT {index} -----")
    print(query)
    print("Score:", result["score"])
    print("Source:", result["metadata"]["source"])
    print("Page:", result["metadata"]["page_number"])

    print("\nContent:")
    print(result["text"])