from backend.app import initialize_application

app = initialize_application()

print("\n===== INITIALIZATION TEST =====")

print("Stored chunks:", len(app["chunks"]))
print("Vector store:", type(app["vector_store"]).__name__)
print("BM25:", type(app["bm25"]).__name__)
print("LLM:", type(app["llm"]).__name__)