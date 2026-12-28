from backend.ingestion.ingest import (
    load_multiple_pdfs,
    validate_documents
)

# Load all PDFs
documents = load_multiple_pdfs("data/raw")

# Validate documents
report = validate_documents(documents)

print("Document Validation Report")
print("--------------------------")

print("Total Documents:", report["total_documents"])
print("Total Pages:", report["total_pages"])
print("Total Empty Pages:", report["total_empty_pages"])
print("Total Extracted Characters:", report["total_characters"])
print("Documents Without Text:", report["documents_without_text"])