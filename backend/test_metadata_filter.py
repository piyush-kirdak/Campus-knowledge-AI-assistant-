from backend.embeddings.embedding_model import (
    load_embedding_model
)

from backend.vectorstore.chroma_store import (
    initialize_vector_store
)

from backend.retrieval.dense_retriever import (
    dense_search
)


embedding_model = load_embedding_model()

vector_store = initialize_vector_store(
    embedding_model
)

query = "What is the attendance requirement?"

# Search without filtering
normal_results = dense_search(
    vector_store,
    query,
    k=5
)

# Search with filtering
filtered_results = dense_search(
    vector_store,
    query,
    k=5,
    metadata_filter={
        "source": "attendance_policy.pdf"
    }
)

print("\n===== NORMAL SEARCH =====")

for doc in normal_results:
    print(doc.metadata["source"])

print("\n===== FILTERED SEARCH =====")

for doc in filtered_results:
    print(doc.metadata["source"])
    print(doc.page_content[:200])