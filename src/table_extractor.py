
import pdfplumber


def extract_tables(pdf_path):

    extracted_tables = []

    with pdfplumber.open(pdf_path) as pdf:

        for page_number, page in enumerate(pdf.pages, start=1):

            tables = page.extract_tables()

            for table_number, table in enumerate(tables, start=1):

                extracted_tables.append({
                    "page": page_number,
                    "table_number": table_number,
                    "data": table
                })

    return extracted_tables


if __name__ == "__main__":

    tables = extract_tables(
        "data/raw/attendance_policy.pdf"
    )

    print("Total tables found:", len(tables))

    for table in tables:

        print("\nPage:", table["page"])
        print("Table:", table["table_number"])

        for row in table["data"]:
            print(row)
