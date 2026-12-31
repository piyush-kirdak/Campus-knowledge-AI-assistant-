# add duplicate detection using a Python set
# next update : for token management
def build_context(
    retrieved_chunks: list[dict],
    max_context_chars: int = 10000
) -> str:

    if max_context_chars <= 0:
        raise ValueError("max_context_chars must be greater than zero")

    if not retrieved_chunks:
        return "No relevant information was found."

    context_parts = []
    seen_chunks = set()
    current_length = 0

    for chunk in retrieved_chunks:

        text = chunk["text"].strip()

        if not text or text in seen_chunks:
            continue

        metadata = chunk["metadata"]

        source = metadata.get("source", "Unknown")
        page_number = metadata.get("page_number", "Unknown")

        formatted_chunk = (
            f"[Source {len(context_parts) + 1}]\n"
            f"Document: {source}\n"
            f"Page: {page_number}\n"
            f"Content:\n{text}"
        )

        separator = "\n\n" if context_parts else ""
        required_length = len(separator) + len(formatted_chunk)

        if current_length + required_length > max_context_chars:
            break

        context_parts.append(formatted_chunk)
        seen_chunks.add(text)
        current_length += required_length

    if not context_parts:
        return "No relevant information was found."

    return "\n\n".join(context_parts)
