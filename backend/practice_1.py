
from backend.processing.chunking import split_documents

# Sample input matching the expected function structure
documents = [
    {
        "text": """
Attendance Policy

Students must maintain 75% attendance.

Examination Rules

Students must follow examination regulations.
        """,
        "metadata": {
            "source": "attendance_policy.pdf",
            "page_number": 1
        }
    }
]

# Execute your function
chunks = split_documents(
    documents,
    chunk_size=100,
    chunk_overlap=20
)

# Display results
print(f"Total chunks generated: {len(chunks)}")

for i, chunk in enumerate(chunks, start=1):
    print(f"\nChunk {i}")
    print("Text:", chunk["text"])
    print("Length:", len(chunk["text"]))
    print("Metadata:", chunk["metadata"])

# Basic validations
assert len(chunks) > 0
assert all(len(chunk["text"]) <= 100 for chunk in chunks)
assert all("metadata" in chunk for chunk in chunks)
assert all(
    chunk["metadata"]["source"] == "attendance_policy.pdf"
    for chunk in chunks
)

print("\nAll tests passed!")
