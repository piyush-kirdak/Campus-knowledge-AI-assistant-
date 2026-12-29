
from backend.ingestion.text_cleaner import clean_text


def process_documents(documents: list) -> list[dict]:

    processed_documents = []

    for document in documents:

        processed_pages = []

        for page in document["pages"]:

            # Clean extracted page text
            cleaned_text = clean_text(page["text"])

            # Preserve page information and metadata
            processed_pages.append({
                "page_number": page["page_number"],
                "text": cleaned_text,
                "metadata": page["metadata"]
            })

        # Preserve document-level information
        processed_documents.append({
            "filename": document["filename"],
            "total_pages": document["total_pages"],
            "empty_pages": document["empty_pages"],
            "empty_page_count": document["empty_page_count"],
            "metadata": document["metadata"],
            "pages": processed_pages
        })

    return processed_documents
