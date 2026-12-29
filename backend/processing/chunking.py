
from langchain_text_splitters import RecursiveCharacterTextSplitter


def split_documents(
    documents: list[dict],
    chunk_size: int = 500,
    chunk_overlap: int = 50
) -> list[dict]:

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n\n", "\n", " ", ""],
        length_function=len,
        is_separator_regex=False
    )

    chunks = []

    for document in documents:
        text = document["text"]

        text_chunks = splitter.split_text(text)

        for index, chunk_text in enumerate(text_chunks):
            chunks.append({
                "text": chunk_text,
                "metadata": {
                    **document["metadata"],
                    "chunk_index": index
                }
            })

    return chunks
