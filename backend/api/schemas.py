from pydantic import BaseModel, Field, field_validator


class QuestionRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=1,
        max_length=1000,
        description="Student's campus-related question"
    )

    @field_validator("question")
    @classmethod
    def validate_question(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Question cannot be empty")
        return value.strip()


class SourceResponse(BaseModel):
    document: str
    page: int | str


class AnswerResponse(BaseModel):
    question: str
    answer: str
    sources: list[SourceResponse]