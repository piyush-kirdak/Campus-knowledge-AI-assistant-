
from pathlib import Path

from backend.ingestion.ingest import (
    load_multiple_pdfs,
    validate_documents
)

from backend.processing.text_processor import process_documents
from backend.processing.chunking import split_documents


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

    # Step 1: Load PDF documents
    raw_data_path = Path("data/raw")

    documents = load_multiple_pdfs(str(raw_data_path))

    print(f"\nPDFs loaded: {len(documents)}")

    # Step 2: Validate documents
    validation = validate_documents(documents)

    print("\nDocument Validation:")
    print(validation)

    # Step 3: Clean document text
    processed_documents = process_documents(documents)

    print("\nText processing completed.")

    # Step 4: Prepare individual pages
    page_documents = prepare_pages_for_chunking(
        processed_documents
    )

    # Step 5: Generate chunks
    final_chunks = split_documents(
        page_documents,
        chunk_size=500,
        chunk_overlap=50
    )

    print("\nChunking completed.")

    # Step 6: Display summary
    print("\n===== PIPELINE SUMMARY =====")
    print(f"Total PDFs: {len(documents)}")
    print(f"Total Pages: {validation['total_pages']}")
    print(f"Total Chunks: {len(final_chunks)}")

    for index, chunk in enumerate(final_chunks[:3], start=1):
        print(f"\nChunk {index}")
        print("Text:", chunk["text"][:200])
        print("Metadata:", chunk["metadata"])

    return final_chunks


if __name__ == "__main__":
    final_chunks = run_ingestion_pipeline()
