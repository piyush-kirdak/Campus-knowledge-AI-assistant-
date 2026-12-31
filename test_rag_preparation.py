from backend.generation.context_builder import build_context
from backend.generation.prompt import build_rag_prompt
import pytest

def test_rag_preparation():

    # Step 1: Simulate retrieved chunks
    retrieved_chunks = [
        {
            "text": "Students must maintain at least 75% attendance.",
            "metadata": {
                "source": "attendance_policy.pdf",
                "page_number": 1,
                "chunk_index": 0
            },
            "rrf_score": 0.032
        },
        {
            "text": "Students must maintain at least 75% attendance.",
            "metadata": {
                "source": "attendance_policy.pdf",
                "page_number": 2,
                "chunk_index": 1
            },
            "rrf_score": 0.030
        },
        {
            "text": "Attendance records are maintained by departments.",
            "metadata": {
                "source": "student_handbook.pdf",
                "page_number": 5,
                "chunk_index": 2
            },
            "rrf_score": 0.025
        }
    ]

    # Step 2: Build context
    context = build_context(
        retrieved_chunks,
        max_context_chars=10000
    )

    # Step 3: Build prompt
    query = "What is the minimum attendance requirement?"

    prompt = build_rag_prompt(
        query=query,
        context=context
    )

    # Step 4: Validate context
    assert "attendance_policy.pdf" in context
    assert "student_handbook.pdf" in context

    # Duplicate text should appear only once
    assert context.count(
        "Students must maintain at least 75% attendance."
    ) == 1

    # Step 5: Validate prompt
    assert query in prompt
    assert context in prompt
    assert "Do not invent information." in prompt

    print("\nRAG preparation test passed!")


if __name__ == "__main__":
    test_rag_preparation()