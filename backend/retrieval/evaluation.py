def precision_at_k(
    retrieved_ids: list,
    relevant_ids: set,
    k: int
) -> float:

    if k <= 0:
        raise ValueError("k must be greater than zero")

    top_k = retrieved_ids[:k]

    if not top_k:
        return 0.0

    relevant_count = sum(
        1 for chunk_id in top_k
        if chunk_id in relevant_ids
    )

    return relevant_count / len(top_k)


def recall_at_k(
    retrieved_ids: list,
    relevant_ids: set,
    k: int
) -> float:

    if k <= 0:
        raise ValueError("k must be greater than zero")

    if not relevant_ids:
        return 0.0

    top_k = retrieved_ids[:k]

    relevant_count = sum(
        1 for chunk_id in top_k
        if chunk_id in relevant_ids
    )

    return relevant_count / len(relevant_ids)


retrieved_ids = [
    "chunk_A",
    "chunk_B",
    "chunk_C",
    "chunk_D",
    "chunk_E"
]

relevant_ids = {
    "chunk_A",
    "chunk_C",
    "chunk_F",
    "chunk_G"
}


precision = precision_at_k(
    retrieved_ids,
    relevant_ids,
    k=5
)

recall = recall_at_k(
    retrieved_ids,
    relevant_ids,
    k=5
)

print("Precision@5:", precision)
print("Recall@5:", recall)