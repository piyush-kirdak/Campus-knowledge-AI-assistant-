from backend.api.schemas import (
    QuestionRequest,
    AnswerResponse
)

# Test incoming question
request = QuestionRequest(
    question="What is the attendance requirement?"
)

print("Request validation successful!")
print(request.model_dump())


# Test outgoing response
response = AnswerResponse(
    question=request.question,
    answer="The minimum attendance requirement is 75%.",
    sources=[
        {
            "document": "student_handbook.pdf",
            "page": 5
        }
    ]
)

print("\nResponse validation successful!")
print(response.model_dump())