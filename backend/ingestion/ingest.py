from pathlib import Path
import pymupdf

# Function 1: Discover PDF files
def discover_pdf_files(folder_path: str) -> list:

    directory_path = Path(folder_path)

    if not directory_path.exists():
        raise FileNotFoundError(f"Directory does not exist: {folder_path}")

    if not directory_path.is_dir():
        raise NotADirectoryError(f"Not a directory: {folder_path}")

    pdf_files = list(directory_path.glob("*.pdf"))

    return pdf_files


# Function 2: Load a single PDF
def load_pdf(file_path: str) -> dict:

    pdf_path = Path(file_path)

    # Step 1: Check whether the file exists
    if not pdf_path.exists():
        raise FileNotFoundError(f"File not found: {file_path}")

    # Step 2: Check whether it is a file
    if not pdf_path.is_file():
        raise ValueError(f"Not a file: {file_path}")

    # Step 3: Initialize lists
    pages = []
    empty_pages = []

    # Step 4: Open PDF
    try:
        with pymupdf.open(pdf_path) as document:

            # Get total page count
            total_pages = len(document)

            # Extract PDF metadata:
            pdf_metadata = document.metadata or {}
            metadata = {
                "filename": pdf_path.name,
                "file_path": str(pdf_path.resolve()),
                "file_size": pdf_path.stat().st_size,
                "title": pdf_metadata.get("title"),
                "author": pdf_metadata.get("author"),
                "subject": pdf_metadata.get("subject"),
                "creation_date": pdf_metadata.get("creationDate"),
                "total_pages": total_pages
            }

            # Step 5: Extract text from every page
            for page_number, page in enumerate(document, start=1):

                text = page.get_text("text")

                # Check for empty pages
                if not text.strip():
                    empty_pages.append(page_number)

                # Store page information
                pages.append({
                    "page_number": page_number,
                    "text": text,
                    "metadata": {
                        "source": pdf_path.name,
                        "page": page_number,
                        "total_pages": total_pages
                }})

    except (pymupdf.FileDataError, pymupdf.EmptyFileError) as e:
        raise ValueError(
            f"Invalid or corrupted PDF: {file_path}"
        ) from e

    # Step 6: Return extracted information
    return {
        "filename": pdf_path.name,
        "total_pages": total_pages,
        "empty_pages": empty_pages,
        "empty_page_count": len(empty_pages),
        "metadata":metadata,
        "pages": pages
    }


# Function 3: Load multiple PDFs
def load_multiple_pdfs(folder_path: str) -> list:

    pdf_files = discover_pdf_files(folder_path)

    documents = []

    for pdf_file in pdf_files:
        document = load_pdf(str(pdf_file))
        documents.append(document)

    return documents
# 
def validate_documents(documents: list) -> dict:

    total_documents = len(documents)
    total_pages = 0
    total_empty_pages = 0
    total_characters = 0
    documents_without_text = []

    for document in documents:

        # Count pages
        total_pages += document["total_pages"]

        # Count empty pages
        total_empty_pages += len(document["empty_pages"])

        # Count extracted characters
        document_characters = 0

        for page in document["pages"]:
            text = page["text"].strip()
            document_characters += len(text)

        total_characters += document_characters

        # Identify documents without usable text
        if document_characters == 0:
            documents_without_text.append(document["filename"])

    return {
        "total_documents": total_documents,
        "total_pages": total_pages,
        "total_empty_pages": total_empty_pages,
        "total_characters": total_characters,
        "documents_without_text": documents_without_text
    }
