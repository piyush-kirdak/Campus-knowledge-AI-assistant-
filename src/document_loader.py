
from pathlib import Path
from langchain_community.document_loaders import PyPDFLoader
from src.text_cleaner import clean_text

def load_all_pdfs(data_dir="data/raw"):

    # Step 1: Find all PDF files
    pdf_files = sorted(Path(data_dir).glob("*.pdf"))

    if not pdf_files:
        print("No PDF files found!")
        return []

    all_documents = []
    failed_files = []

    print(f"Found {len(pdf_files)} PDF files.\n")

    # Step 2: Process each PDF
    for pdf_path in pdf_files:

        try:
            print(f"Loading: {pdf_path.name}")

            loader = PyPDFLoader(str(pdf_path))
            documents = loader.load()

            # Step 3: Add filename metadata
            for doc in documents:
                doc.metadata["source"] = pdf_path.name

                # Clean extracted page text
                doc.page_content = clean_text(doc.page_content)
            # Step 4: Combine documents
            all_documents.extend(documents)

            print(f"Pages extracted: {len(documents)}")

        except Exception as e:
            failed_files.append(pdf_path.name)
            print(f"Error loading {pdf_path.name}: {e}")

    # Step 5: Display summary
    print("\n========== LOADING SUMMARY ==========")
    print(f"Total PDFs found: {len(pdf_files)}")
    print(f"Successfully processed: {len(pdf_files) - len(failed_files)}")
    print(f"Failed PDFs: {len(failed_files)}")
    print(f"Total pages extracted: {len(all_documents)}")

    if failed_files:
        print("Failed files:", failed_files)

    return all_documents

if __name__ == "__main__":

    documents = load_all_pdfs()

    print("\n========== EXTRACTION VERIFICATION ==========")

    for doc in documents:

        print("\nSource:", doc.metadata["source"])
        print("Page:", doc.metadata["page"] + 1)
        print("Total characters:", len(doc.page_content))

        if doc.metadata["page"] == 0:

            print("\nFULL PAGE 1 CONTENT:")
            print(doc.page_content)

            print("\nSECTION CHECK:")

            keywords = [
                "Purpose",
                "Scope",
                "Definitions",
                "Guiding Principles"
            ]

            for keyword in keywords:
                print(keyword, ":", keyword.lower() in doc.page_content.lower())