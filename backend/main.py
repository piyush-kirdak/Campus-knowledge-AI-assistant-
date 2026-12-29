
from pathlib import Path

from backend.ingestion.ingest import (
    load_multiple_pdfs,
    validate_documents
)
from backend.processing.text_processor import process_documents
from backend.processing.chunking import split_documents

from backend.embeddings.embedding_model import (
    load_embedding_model,
    generate_embeddings
)

from backend.vectorstore.chroma_store import (
    initialize_vector_store,
    add_chunks_to_vector_store
)


def prepare_pages_for_chunking(documents: list) -> list[dict]:
    pages = []

    for document in documents:
        for page in document["pages"]:
            pages.append({
                "text": page["text"],
                "metadata": {
                    "source": page["metadata"]["source"],
                    "page_number": page["metadata"]["page"],
                    "total_pages": page["metadata"]["total_pages"]
                }
            })

    return pages


def run_ingestion_pipeline():

    print("\n===== CAMPUS AI INGESTION PIPELINE =====")

    # Step 1: Load PDFs
    documents = load_multiple_pdfs("data/raw")

    validation = validate_documents(documents)

    # Step 2: Process documents
    processed_documents = process_documents(documents)

    # Step 3: Prepare pages
    page_documents = prepare_pages_for_chunking(
        processed_documents
    )

    # Step 4: Chunking
    final_chunks = split_documents(
        page_documents,
        chunk_size=500,
        chunk_overlap=50
    )

    print(f"\nTotal chunks: {len(final_chunks)}")

    # Step 5: Load embedding model
    embedding_model = load_embedding_model()

    # Step 6: Generate embeddings
    embedded_chunks = generate_embeddings(
        final_chunks,
        embedding_model
    )

    # Step 7: Initialize ChromaDB
    vector_store = initialize_vector_store(
        embedding_model
    )

    # Step 8: Store embedded chunks
    stored_count = add_chunks_to_vector_store(
        vector_store,
        embedded_chunks
    )

    # Step 9: Pipeline summary
    print("\n===== FINAL PIPELINE SUMMARY =====")

    print(f"Total PDFs: {len(documents)}")
    print(f"Total Pages: {validation['total_pages']}")
    print(f"Total Chunks: {len(final_chunks)}")
    print(f"Total Embedded Chunks: {len(embedded_chunks)}")
    print(f"Total Stored Chunks: {stored_count}")

    if embedded_chunks:
        print(
            "Vector Dimensions:",
            len(embedded_chunks[0]["embedding"])
        )

    print("Vector Database: ChromaDB")
    print("Collection: campus_knowledge")
    print("Storage: data/chroma_db/")

    return vector_store


if __name__ == "__main__":
    vector_store = run_ingestion_pipeline()
