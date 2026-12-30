from rank_bm25 import BM25Okapi


def build_bm25_index(chunks: list[dict]):

    if not chunks:
        raise ValueError("Chunks cannot be empty")

    tokenized_corpus = []

    for chunk in chunks:
        text = chunk["text"]

        tokens = text.lower().split()

        tokenized_corpus.append(tokens)

    bm25 = BM25Okapi(tokenized_corpus)

    return bm25

def bm25_search(
    bm25,
    chunks: list[dict],
    query: str,
    k: int = 3
):

    if not isinstance(query, str) or not query.strip():
        raise ValueError("Query must be a non-empty string")

    if k <= 0:
        raise ValueError("k must be greater than zero")

    query_tokens = query.lower().split()

    scores = bm25.get_scores(query_tokens)

    ranked_indices = sorted(
        range(len(scores)),
        key=lambda index: scores[index],
        reverse=True
    )

    results = []

    for index in ranked_indices[:k]:

        results.append({
            "text": chunks[index]["text"],
            "metadata": chunks[index]["metadata"],
            "score": float(scores[index])
        })

    return results