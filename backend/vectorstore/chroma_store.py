from langchain_chroma import Chroma
from pathlib import Path
from backend.embeddings.embedding_model import load_embedding_model
Chroma_db_path = Path("data/chroma_db")
Collection_name  = "campus_knowledge"

def initialize_vector_store(embedding_model):
  # create storage dir if it does'nt exist 
  Chroma_db_path.mkdir(
    parents=True,
    exist_ok=True
  )
  vector_store = Chroma(
    collection_name = Collection_name,
    embedding_function = embedding_model,
    persist_directory = str(Chroma_db_path)
  )
  return vector_store

def add_chunks_to_vector_store(
  vector_store,
  embedded_chunk:list[dict]):
  if not embedded_chunk:
    return 0

  text = []
  vector = []
  metadata = []
  ids = []

  for index,chunk in enumerate(embedded_chunk):
    text.append(chunk['text'])
    vector.append(chunk['embedding'])
    metadata.append(chunk["metadata"])
    ids.append(
            f"{chunk['metadata']['source']}_"
            f"{chunk['metadata']['page_number']}_"
            f"{chunk['metadata']['chunk_index']}"
        )

  vector_store._collection.upsert(
        ids=ids,
        embeddings=vector,
        documents=text,
        metadatas=metadata
    )
  return len(ids)
# ChromaDB already stores your 58 chunks and their metadata.
# Instead of reading and processing all PDFs again, we retrieve the stored text and metadata to build the BM25 index.
# zip() pairs corresponding documents and metadata together.
def load_chunks_from_vector_store(vector_store) -> list[dict]:

    stored_data = vector_store.get(
        include=["documents", "metadatas"]
    )

    documents = stored_data["documents"]
    metadatas = stored_data["metadatas"]

    chunks = []

    for text, metadata in zip(documents, metadatas):
        chunks.append({
            "text": text,
            "metadata": metadata
        })

    return chunks