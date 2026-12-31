
from langchain_ollama import ChatOllama
from backend.generation.prompt import build_rag_prompt

MODEL_NAME = "qwen3.5:4b"


def load_llm():
    llm = ChatOllama(
        model=MODEL_NAME,
        temperature=0.3
    )
    return llm


def generate_answer(
    llm,
    query: str,
    context: str
) -> str:

    prompt = build_rag_prompt(
        query=query,
        context=context
    )

    response = llm.invoke(prompt)

    return response.content
