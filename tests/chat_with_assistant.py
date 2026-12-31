
from backend.app import initialize_application, ask_question


def main():

    print("\n===================================")
    print("     CAMPUS KNOWLEDGE AI")
    print("===================================")
    print("Initializing assistant...")

    app = initialize_application()

    print("\nAssistant is ready!")
    print("Ask your campus-related questions.")
    print("Type 'exit' to stop.\n")

    while True:

        question = input("You: ").strip()

        if question.lower() == "exit":
            print("\nThank you for using Campus AI!")
            break

        if not question:
            print("Please enter a question.")
            continue

        try:
            result = ask_question(
                app=app,
                query=question
            )

            print("\nCampus AI:")
            print(result["answer"])

            print("\nSources:")

            if result["sources"]:
                for source in result["sources"]:
                    print(
                        f"- {source['document']} "
                        f"(Page {source['page']})"
                    )
            else:
                print("No source references returned.")

            print("\n" + "-" * 45 + "\n")

        except Exception as error:
            print("\nSomething went wrong:")
            print(type(error).__name__, error)


if __name__ == "__main__":
    main()
