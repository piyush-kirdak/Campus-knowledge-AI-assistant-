import re
def clean_text(text: str) -> str:

    if not isinstance(text, str):
        raise TypeError("Input must be a string")

    # Remove leading and trailing whitespace
    text = text.strip()

    # Normalize repeated spaces and tabs
    text = re.sub(r'[ \t]+', ' ', text)

    # Normalize excessive newlines
    text = re.sub(r'\n{3,}', '\n\n', text)

    return text


def clean_documents(documents: list) -> list:

    # Store processed documents
    cleaned_documents = []

    # Loop through every document
    for document in documents:

        # Copy document to preserve existing metadata
        cleaned_document = document.copy()

        cleaned_pages = []

        # Loop through every page
        for page in document["pages"]:

            # Copy page to preserve metadata
            cleaned_page = page.copy()

            # Clean extracted text
            cleaned_page["text"] = clean_text(page["text"])

            # Collect cleaned pages
            cleaned_pages.append(cleaned_page)

        # Replace pages with cleaned pages
        cleaned_document["pages"] = cleaned_pages

        # Collect processed document
        cleaned_documents.append(cleaned_document)

    return cleaned_documents