from langchain_ollama import OllamaEmbeddings 
MODEL_NAME = 'nomic-embed-text:latest'

def load_embedding_model():
  embeddings = OllamaEmbeddings(
    model =MODEL_NAME
  )
  return embeddings

def generate_embeddings(
    chunks: list[dict],
    embeddings
) -> list[dict]:

    if not isinstance(chunks, list):
        raise TypeError("Chunks must be a list")

    if not chunks:
        return []

    texts = []

    for chunk in chunks:

        if not isinstance(chunk, dict):
            raise TypeError("Every chunk must be a dictionary")

        text = chunk.get("text")

        if not isinstance(text, str) or not text.strip():
            raise ValueError("Every chunk must contain valid text")

        texts.append(text)

    vectors = embeddings.embed_documents(texts)

    if len(vectors) != len(chunks):
        raise ValueError("Embedding count does not match chunk count")

    embedded_chunks = []

    for chunk, vector in zip(chunks, vectors):

        embedded_chunks.append({
            "text": chunk["text"],
            "embedding": vector,
            "metadata": chunk["metadata"]
        })

    return embedded_chunks
