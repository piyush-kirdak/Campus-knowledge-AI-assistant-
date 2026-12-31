from backend.app import (
    initialize_application,
    ask_question
)

# Initialize all components once
app = initialize_application()

# Ask a question
query = "What is the minimum attendance requirement?"

result = ask_question(
    app=app,
    query=query
)

print("\n========== CAMPUS AI ASSISTANT ==========")

print("\nQUESTION:")
print(result["query"])

print("\nANSWER:")
print(result["answer"])

print("\nSOURCES:")

for source in result["sources"]:
    print(
        f"Document: {source['document']} | "
        f"Page: {source['page']}"
    )

print("\n=========================================")