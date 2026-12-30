def reciprocal_rank_fusion(
    dense_results: list,
    bm25_results: list,
    k: int = 60
):
    fused_scores = {}
    chunk_data = {}

    # Process dense results
    for rank, doc in enumerate(dense_results, start=1):

        chunk_id = (
            doc.metadata["source"],
            doc.metadata["page_number"],
            doc.metadata["chunk_index"]
        )

        fused_scores[chunk_id] = (
            fused_scores.get(chunk_id, 0)
            + 1 / (k + rank)
        )

        chunk_data[chunk_id] = {
            "text": doc.page_content,
            "metadata": doc.metadata
        }

    # Process BM25 results
    for rank, doc in enumerate(bm25_results, start=1):

        chunk_id = (
            doc["metadata"]["source"],
            doc["metadata"]["page_number"],
            doc["metadata"]["chunk_index"]
        )

        fused_scores[chunk_id] = (
            fused_scores.get(chunk_id, 0)
            + 1 / (k + rank)
        )

        chunk_data[chunk_id] = {
            "text": doc["text"],
            "metadata": doc["metadata"]
        }

    # Sort chunks by combined RRF score
    ranked_chunks = sorted(
        fused_scores,
        key=lambda chunk_id: fused_scores[chunk_id],
        reverse=True
    )

    results = []

    for chunk_id in ranked_chunks:

        results.append({
            "text": chunk_data[chunk_id]["text"],
            "metadata": chunk_data[chunk_id]["metadata"],
            "rrf_score": fused_scores[chunk_id]
        })

    return results